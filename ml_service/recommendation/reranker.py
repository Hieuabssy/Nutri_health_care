"""Post-ranking logic for recommendation personalization constraints."""

from __future__ import annotations

from ml_service.schemas import FoodItem, RerankContext


def rerank(candidates: list[FoodItem], context: RerankContext) -> list[FoodItem]:
    """Apply calorie filter, diversity penalty, and time-based boosts."""

    filtered = [
        candidate
        for candidate in candidates
        if candidate.calories_per_person <= context.daily_remaining_cal
    ]

    reranked: list[FoodItem] = []
    for item in filtered:
        base_score = item.score if item.score is not None else 1.0
        adjusted_score = base_score

        if item.food_id in context.recently_eaten:
            adjusted_score *= 0.7

        if context.time_of_day == "morning" and (item.cook_time_label or "").strip().lower() == "nhanh":
            adjusted_score *= 1.15

        reranked.append(item.model_copy(update={"score": adjusted_score}))

    reranked.sort(key=lambda food: food.score or 0.0, reverse=True)
    return reranked
