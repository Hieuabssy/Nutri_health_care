"""Pydantic schemas for API requests and responses."""

from typing import Literal

from pydantic import BaseModel, Field


class DetectionResult(BaseModel):
    """Detected food object from YOLO inference."""

    label: str
    confidence: float = Field(ge=0.0, le=1.0)
    bbox: list[float] = Field(min_length=4, max_length=4)
    area_ratio: float = Field(ge=0.0, le=1.0)


class NutritionEstimate(BaseModel):
    """Estimated nutrition derived from detection and food metadata."""

    food_name: str
    estimated_cal: float = Field(ge=0.0)
    protein: float = Field(ge=0.0)
    fat: float = Field(ge=0.0)
    carb: float = Field(ge=0.0)
    portion_factor: float = Field(ge=0.0)
    confidence: float = Field(ge=0.0, le=1.0)
    source_food_id: str | None = None


class DetectResponse(BaseModel):
    """Response payload for /detect."""

    detections: list[DetectionResult]
    nutrition_summary: list[NutritionEstimate]


class FoodItem(BaseModel):
    """Recommended food item."""

    food_id: str
    name: str
    calories_per_person: float = Field(ge=0.0)
    protein: float = Field(ge=0.0)
    fat: float = Field(ge=0.0)
    carb: float = Field(ge=0.0)
    cook_time_minutes: int | None = None
    cook_time_label: str | None = None
    image_url: str | None = None
    score: float | None = None


class RerankContext(BaseModel):
    """Context used by reranker to adjust candidate ordering."""

    recently_eaten: list[str] = Field(default_factory=list)
    time_of_day: Literal["morning", "noon", "evening"] = "noon"
    daily_remaining_cal: float = Field(ge=0.0)


class RecommendRequest(BaseModel):
    """Request payload for profile-based recommendation."""

    goal: str
    max_cal: float = Field(gt=0.0)
    meal_type: str
    allergies: list[str] = Field(default_factory=list)
    max_cook_time: int | None = Field(default=None, ge=0)
    recently_eaten: list[str] = Field(default_factory=list)
    top_k: int = Field(default=10, ge=1, le=100)
    rerank_context: RerankContext | None = None


class RecommendResponse(BaseModel):
    """Response payload for /recommend."""

    recommendations: list[FoodItem]


class MealSummary(BaseModel):
    """Single meal summary in user context."""

    name: str
    calories: float = Field(ge=0.0)
    protein: float = Field(ge=0.0)


class UserContext(BaseModel):
    """User profile and daily tracking data used by coach."""

    name: str
    goal: Literal["lose_weight", "gain_muscle", "maintain"]
    daily_cal_target: float = Field(gt=0.0)
    daily_remaining_cal: float = Field(ge=0.0)
    today_meals: list[MealSummary] = Field(default_factory=list)
    streak: int = Field(ge=0)
    allergies: list[str] = Field(default_factory=list)


class ChatRequest(BaseModel):
    """Request payload for coach chat endpoints."""

    user_id: str
    message: str
    user_context: UserContext


class ChatResponse(BaseModel):
    """Response payload for /coach/chat."""

    reply: str
    session_id: str


class ResetSessionRequest(BaseModel):
    """Request payload for /coach/reset."""

    user_id: str


class HealthResponse(BaseModel):
    """Health check response payload."""

    status: str
    models_loaded: bool
