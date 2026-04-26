"""YOLOv8 inference wrapper for food detection."""

from __future__ import annotations

import io
import threading

from PIL import Image
from ultralytics import YOLO

from ml_service.schemas import DetectionResult


class YOLOFoodDetector:
    """Load and reuse a singleton YOLO model for food detection."""

    _model_cache: dict[str, YOLO] = {}
    _cache_lock = threading.Lock()

    def __init__(self, model_path: str, confidence_threshold: float = 0.45) -> None:
        """Initialize detector and load model once per model path."""

        self.model_path = model_path
        self.confidence_threshold = confidence_threshold
        self.model = self._get_or_load_model(model_path)

    @classmethod
    def _get_or_load_model(cls, model_path: str) -> YOLO:
        """Load YOLO model lazily and cache it by path."""

        with cls._cache_lock:
            if model_path in cls._model_cache:
                return cls._model_cache[model_path]

            try:
                model = YOLO(model_path)
            except Exception as exc:
                raise RuntimeError(f"Failed to load YOLO model from '{model_path}': {exc}") from exc

            cls._model_cache[model_path] = model
            return model

    def detect(self, image: bytes | Image.Image) -> list[DetectionResult]:
        """Run detection and return filtered results sorted by confidence."""

        pil_image = self._to_pil_image(image)
        image_width, image_height = pil_image.size
        image_area = max(float(image_width * image_height), 1.0)

        try:
            results = self.model.predict(pil_image, verbose=False)
        except Exception as exc:
            raise RuntimeError(f"YOLO inference failed: {exc}") from exc

        detections: list[DetectionResult] = []
        for result in results:
            names = result.names
            for box in result.boxes:
                confidence = float(box.conf[0].item())
                if confidence < self.confidence_threshold:
                    continue

                cls_id = int(box.cls[0].item())
                label = str(names.get(cls_id, str(cls_id)))
                x1, y1, x2, y2 = [float(v) for v in box.xyxy[0].tolist()]
                bbox_area = max((x2 - x1), 0.0) * max((y2 - y1), 0.0)
                area_ratio = min(max(bbox_area / image_area, 0.0), 1.0)

                detections.append(
                    DetectionResult(
                        label=label,
                        confidence=confidence,
                        bbox=[x1, y1, x2, y2],
                        area_ratio=area_ratio,
                    )
                )

        detections.sort(key=lambda item: item.confidence, reverse=True)
        return detections

    @staticmethod
    def _to_pil_image(image: bytes | Image.Image) -> Image.Image:
        """Convert bytes or PIL image input to RGB PIL image."""

        if isinstance(image, Image.Image):
            return image.convert("RGB")

        try:
            return Image.open(io.BytesIO(image)).convert("RGB")
        except Exception as exc:
            raise RuntimeError(f"Failed to decode input image: {exc}") from exc
