"""Content-based recommendation logic."""

from __future__ import annotations

import numpy as np


class ContentBasedRecommender:
    """Lightweight recommender used for compatibility with serialized pickle models."""

    def recommend_by_profile(
        self,
        goal: str,
        max_cal: float,
        meal_type: str,
        allergies: list[str] | None = None,
        max_cook_time: int | None = None,
        recently_eaten: list[str] | None = None,
        top_k: int = 10,
    ) -> list[dict]:
        """Recommend foods using dataframe filtering and optional score sorting."""

        allergies = allergies or []
        recently_eaten = recently_eaten or []
        food_df = getattr(self, "food_df", None)
        if food_df is None:
            return []

        df = food_df.copy()
        if "calories_per_person" in df.columns:
            df = df[df["calories_per_person"] <= max_cal]
        if "meal_type" in df.columns and meal_type:
            df = df[df["meal_type"].astype(str).str.lower() == meal_type.lower()]
        if "cook_time_minutes" in df.columns and max_cook_time is not None:
            df = df[df["cook_time_minutes"] <= max_cook_time]

        for allergy in allergies:
            allergy_lower = allergy.lower()
            if "ingredients" in df.columns:
                df = df[~df["ingredients"].astype(str).str.lower().str.contains(allergy_lower, na=False)]

        if "score" in df.columns:
            df = df.sort_values(by="score", ascending=False)
        elif "protein" in df.columns and goal == "gain_muscle":
            df = df.sort_values(by="protein", ascending=False)
        elif "calories_per_person" in df.columns and goal == "lose_weight":
            df = df.sort_values(by="calories_per_person", ascending=True)

        if "food_id" in df.columns and recently_eaten:
            uneaten = df[~df["food_id"].astype(str).isin(recently_eaten)]
            if not uneaten.empty:
                df = uneaten

        return df.head(top_k).to_dict(orient="records")

    def recommend_similar(self, food_id: str, top_k: int = 5) -> list[dict]:
        """Recommend similar items from similarity matrix if available."""

        food_df = getattr(self, "food_df", None)
        sim_matrix = getattr(self, "sim_matrix", None)
        food_id_index = getattr(self, "food_id_index", None)
        if food_df is None:
            return []

        if sim_matrix is None or not food_id_index or food_id not in food_id_index:
            return (
                food_df[food_df["food_id"].astype(str) != str(food_id)]
                .head(top_k)
                .to_dict(orient="records")
            )

        target_idx = int(food_id_index[food_id])
        similarities = np.asarray(sim_matrix[target_idx]).reshape(-1)
        ranked_idx = np.argsort(similarities)[::-1]
        ranked_idx = [idx for idx in ranked_idx if idx != target_idx][:top_k]
        return food_df.iloc[ranked_idx].to_dict(orient="records")


class RuleBasedEngine:
    """Compatibility placeholder for legacy pickled rule-engine objects."""

    def apply_rules(self, items, *args, **kwargs):
        """Return items unchanged when legacy rule logic is unavailable."""

        return items
