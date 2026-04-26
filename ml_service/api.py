"""FastAPI application for NutriHealth ML inference services."""

from __future__ import annotations

import asyncio
import logging
import time
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from ml_service.coach.coach_service import CoachService
from ml_service.coach.gemini_client import GeminiClient
from ml_service.config import get_settings
from ml_service.food_detection.detector import YOLOFoodDetector
from ml_service.food_detection.nutrition_lookup import load_food_database
from ml_service.food_detection.portion_estimator import estimate_nutrition
from ml_service.recommendation.engine import RecommendationEngine
from ml_service.recommendation.reranker import rerank
from ml_service.schemas import (
    ChatRequest,
    ChatResponse,
    DetectResponse,
    HealthResponse,
    RecommendRequest,
    RecommendResponse,
    ResetSessionRequest,
)

logger = logging.getLogger("ml_service")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load long-lived model assets once on application startup."""

    app.state.detector = None
    app.state.recommender = None
    app.state.food_db = None
    app.state.coach_service = None
    app.state.models_loaded = False

    try:
        app.state.detector = YOLOFoodDetector(
            model_path=settings.YOLO_MODEL_PATH,
            confidence_threshold=settings.YOLO_CONFIDENCE,
        )
    except Exception as exc:
        logger.error("Failed to initialize YOLO detector: %s", exc)

    try:
        app.state.recommender = RecommendationEngine(settings.RECOMMENDER_PATH)
    except Exception as exc:
        logger.error("Failed to initialize recommender: %s", exc)

    try:
        app.state.food_db = load_food_database(settings.FOOD_DB_PATH)
    except Exception as exc:
        logger.error("Failed to load food DB: %s", exc)

    try:
        if settings.GEMINI_API_KEY:
            gemini_client = GeminiClient(
                api_key=settings.GEMINI_API_KEY,
                max_chat_sessions=settings.MAX_CHAT_SESSIONS,
            )
            app.state.coach_service = CoachService(client=gemini_client)
        else:
            logger.warning("GEMINI_API_KEY is empty; coach endpoints will be unavailable.")
    except Exception as exc:
        logger.error("Failed to initialize Gemini client: %s", exc)

    app.state.models_loaded = (
        app.state.detector is not None
        and app.state.recommender is not None
        and app.state.food_db is not None
    )
    yield


app = FastAPI(title="NutriHealth ML Service", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://172.30.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_logging_middleware(request: Request, call_next):
    """Attach request ID and log latency/status for every endpoint call."""

    request_id = str(uuid.uuid4())
    start = time.perf_counter()
    status_code = 500
    try:
        response = await call_next(request)
        status_code = response.status_code
        response.headers["X-Request-ID"] = request_id
        return response
    finally:
        latency_ms = (time.perf_counter() - start) * 1000
        logger.info(
            "request_id=%s method=%s path=%s status=%s latency_ms=%.2f",
            request_id,
            request.method,
            request.url.path,
            status_code,
            latency_ms,
        )


@app.post("/detect", response_model=DetectResponse)
async def detect_food(request: Request, image: UploadFile = File(...)) -> DetectResponse:
    """Detect food from uploaded image and estimate nutrition."""

    detector = request.app.state.detector
    food_db = request.app.state.food_db
    if detector is None or food_db is None:
        raise HTTPException(status_code=503, detail="Detection service is not ready.")

    try:
        image_bytes = await image.read()
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to read uploaded image: {exc}") from exc

    detections = await asyncio.to_thread(detector.detect, image_bytes)
    nutrition_summary = await asyncio.to_thread(estimate_nutrition, detections, food_db)
    return DetectResponse(detections=detections, nutrition_summary=nutrition_summary)


@app.post("/recommend", response_model=RecommendResponse)
async def recommend_foods(request: Request, payload: RecommendRequest) -> RecommendResponse:
    """Recommend foods for a user profile and optionally rerank with context."""

    recommender = request.app.state.recommender
    if recommender is None:
        raise HTTPException(status_code=503, detail="Recommendation service is not ready.")

    recommendations = await asyncio.to_thread(
        recommender.recommend_by_profile,
        payload.goal,
        payload.max_cal,
        payload.meal_type,
        payload.allergies,
        payload.max_cook_time,
        payload.recently_eaten,
        payload.top_k,
    )
    if payload.rerank_context:
        recommendations = await asyncio.to_thread(rerank, recommendations, payload.rerank_context)
    return RecommendResponse(recommendations=recommendations[: payload.top_k])


@app.get("/recommend/similar/{food_id}", response_model=RecommendResponse)
async def recommend_similar_foods(request: Request, food_id: str) -> RecommendResponse:
    """Return top-5 foods similar to the provided food ID."""

    recommender = request.app.state.recommender
    if recommender is None:
        raise HTTPException(status_code=503, detail="Recommendation service is not ready.")

    recommendations = await asyncio.to_thread(recommender.recommend_similar, food_id, 5)
    return RecommendResponse(recommendations=recommendations)


@app.post("/coach/chat", response_model=ChatResponse)
async def coach_chat(request: Request, payload: ChatRequest) -> ChatResponse:
    """Generate non-stream coaching reply for a user message."""

    coach_service: CoachService | None = request.app.state.coach_service
    if coach_service is None:
        raise HTTPException(status_code=503, detail="Coach service is not ready.")

    reply = await coach_service.chat(
        user_id=payload.user_id,
        message=payload.message,
        user_context=payload.user_context,
    )
    return ChatResponse(reply=reply, session_id=payload.user_id)


@app.post("/coach/stream")
async def coach_stream(request: Request, payload: ChatRequest) -> StreamingResponse:
    """Stream coaching response chunks over Server-Sent Events."""

    coach_service: CoachService | None = request.app.state.coach_service
    if coach_service is None:
        raise HTTPException(status_code=503, detail="Coach service is not ready.")

    async def event_generator():
        try:
            async for chunk in coach_service.stream_chat(
                user_id=payload.user_id,
                message=payload.message,
                user_context=payload.user_context,
            ):
                yield f"data: {chunk}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as exc:
            yield f"data: [ERROR] {exc}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@app.post("/coach/reset")
async def coach_reset(request: Request, payload: ResetSessionRequest) -> dict[str, str]:
    """Reset Gemini conversation session for a given user ID."""

    coach_service: CoachService | None = request.app.state.coach_service
    if coach_service is None:
        raise HTTPException(status_code=503, detail="Coach service is not ready.")

    await asyncio.to_thread(coach_service.reset_session, payload.user_id)
    return {"status": "ok"}


@app.get("/health", response_model=HealthResponse)
async def health(request: Request) -> HealthResponse:
    """Return service health and startup model loading status."""

    return HealthResponse(status="ok", models_loaded=bool(request.app.state.models_loaded))
