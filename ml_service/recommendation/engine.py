"""Inference-only recommendation engine for trained content-based bundle."""

from __future__ import annotations

import pickle
import threading
from pathlib import Path

from ml_service.recommendation.content_based import ContentBasedRecommender, RuleBasedEngine
from ml_service.schemas import FoodItem


class _CompatibilityUnpickler(pickle.Unpickler):
    """Unpickler that remaps legacy __main__ classes to local modules."""

    def find_class(self, module: str, name: str):
        if module == "__main__" and name == "ContentBasedRecommender":
            return ContentBasedRecommender
        if module == "__main__" and name == "RuleBasedEngine":
            return RuleBasedEngine
        return super().find_class(module, name)


class RecommendationEngine:
    """Load recommender bundle once and expose inference helper methods."""

    _bundle_cache: dict[str, dict] = {}
    _cache_lock = threading.Lock()

    def __init__(self, model_path: str) -> None:
        """Initialize recommendation engine from pretrained pickle bundle."""

        self.model_path = model_path
        self.bundle = self._load_bundle_once(model_path)
        self.recommender = self.bundle["recommender"]
        self.food_df = self.bundle["food_df"]

    @classmethod
    def _load_bundle_once(cls, model_path: str) -> dict:
        """Load serialized recommender bundle from pickle with caching."""

        with cls._cache_lock:
            if model_path in cls._bundle_cache:
                return cls._bundle_cache[model_path]

            try:
                with Path(model_path).open("rb") as file:
                    bundle = _CompatibilityUnpickler(file).load()
            except Exception as exc:
                raise RuntimeError(
                    f"Failed to load recommender bundle from '{model_path}': {exc}"
                ) from exc

            required_keys = {
                "recommender",
                "rule_engine",
                "sim_matrix",
                "knn_model",
                "food_id_index",
                "tfidf_vectorizer",
                "nutrition_scaler",
                "food_df",
            }
            missing = required_keys.difference(bundle.keys())
            if missing:
                raise RuntimeError(
                    f"Recommender bundle missing keys: {sorted(missing)}"
                )

            cls._bundle_cache[model_path] = bundle
            return bundle

    def recommend_by_profile(
        self,
        goal: str,
        max_cal: float,
        meal_type: str,
        allergies: list[str],
        max_cook_time: int | None,
        recently_eaten: list[str],
        top_k: int,
    ) -> list[FoodItem]:
        """Return top-k profile recommendations mapped to API schema."""

        try:
            raw_items = self.recommender.recommend_by_profile(
                goal=goal,
                max_cal=max_cal,
                meal_type=meal_type,
                allergies=allergies,
                max_cook_time=max_cook_time,
                recently_eaten=recently_eaten,
                top_k=top_k,
            )
        except Exception as exc:
            raise RuntimeError(f"Profile recommendation failed: {exc}") from exc

        return [self._to_food_item(item) for item in raw_items[:top_k]]

    def recommend_similar(self, food_id: str, top_k: int) -> list[FoodItem]:
        """Return top-k similar foods for a given source food ID."""

        try:
            raw_items = self.recommender.recommend_similar(food_id=food_id, top_k=top_k)
        except Exception as exc:
            raise RuntimeError(f"Similar recommendation failed for '{food_id}': {exc}") from exc

        return [self._to_food_item(item) for item in raw_items[:top_k]]

    def _to_food_item(self, item) -> FoodItem:
        """Normalize recommender output (dict/object) to FoodItem schema."""

        if isinstance(item, dict):
            source = item
        else:
            source = vars(item)

        image_url = source.get("image_url") or source.get("image") or source.get("thumbnail_url")
        if not image_url:
            image_url = self._find_image_url_in_food_df(str(source.get("food_id", "")))

        return FoodItem(
            food_id=str(source.get("food_id", "")),
            name=str(source.get("name", "")),
            calories_per_person=float(source.get("calories_per_person", 0.0)),
            protein=float(source.get("protein", 0.0)),
            fat=float(source.get("fat", 0.0)),
            carb=float(source.get("carb", 0.0)),
            cook_time_minutes=(
                int(source["cook_time_minutes"]) if source.get("cook_time_minutes") is not None else None
            ),
            cook_time_label=source.get("cook_time_label"),
            image_url=image_url,
            score=float(source["score"]) if source.get("score") is not None else None,
        )

    def _find_image_url_in_food_df(self, food_id: str) -> str | None:
        """Resolve image URL from loaded food dataframe by food_id."""

        if not food_id:
            return None
        if "food_id" not in self.food_df.columns:
            return None

        image_columns = ["image_url", "image_link", "image", "thumbnail_url", "photo_url"]
        available_image_col = next((col for col in image_columns if col in self.food_df.columns), None)
        if not available_image_col:
            return None

        rows = self.food_df[self.food_df["food_id"].astype(str) == food_id]
        if rows.empty:
            return None

        value = rows.iloc[0].get(available_image_col)
        return str(value) if value is not None else None
