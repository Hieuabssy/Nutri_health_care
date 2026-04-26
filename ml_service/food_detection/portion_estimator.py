"""Estimate nutrition from detected foods and relative portion sizes."""

from __future__ import annotations

from ml_service.food_detection.nutrition_lookup import fuzzy_find_food
from ml_service.schemas import DetectionResult, NutritionEstimate


def _clamp(value: float, min_value: float, max_value: float) -> float:
    """Clamp a numeric value into a closed range."""

    return max(min_value, min(value, max_value))


def estimate_nutrition(
    detections: list[DetectionResult],
    food_db,
) -> list[NutritionEstimate]:
    """Estimate calories and macros for each detection using food DB values."""

    nutrition_estimates: list[NutritionEstimate] = []

    for detection in detections:
        matched_food = fuzzy_find_food(detection.label, food_db, cutoff=0.6)
        if matched_food is None:
            continue

        try:
            base_cal = float(matched_food["calories_per_person"])
            base_protein = float(matched_food["protein"])
            base_fat = float(matched_food["fat"])
            base_carb = float(matched_food["carb"])
        except Exception as exc:
            raise RuntimeError(
                f"Invalid nutrition numeric values for matched food '{matched_food.get('name', 'unknown')}': {exc}"
            ) from exc

        portion_factor = _clamp(detection.area_ratio / 0.15, 0.3, 2.0)
        estimated_cal = base_cal * portion_factor

        nutrition_estimates.append(
            NutritionEstimate(
                food_name=str(matched_food["name"]),
                estimated_cal=estimated_cal,
                protein=base_protein * portion_factor,
                fat=base_fat * portion_factor,
                carb=base_carb * portion_factor,
                portion_factor=portion_factor,
                confidence=detection.confidence,
                source_food_id=str(matched_food.get("food_id", "")),
            )
        )

    return nutrition_estimates
