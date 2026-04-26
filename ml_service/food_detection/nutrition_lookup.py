"""Utilities for loading and matching food nutrition metadata."""

from difflib import get_close_matches

import pandas as pd


REQUIRED_COLUMNS = {
    "food_id",
    "calories_per_person",
    "protein",
    "fat",
}


def load_food_database(csv_path: str) -> pd.DataFrame:
    """Load food metadata CSV with validation and normalized labels."""

    try:
        food_df = pd.read_csv(csv_path)
    except Exception as exc:
        raise RuntimeError(f"Failed to read food database CSV at '{csv_path}': {exc}") from exc

    food_df = _normalize_food_columns(food_df)
    missing_cols = REQUIRED_COLUMNS.difference(food_df.columns)
    if missing_cols:
        raise RuntimeError(
            f"Food database missing required columns: {sorted(missing_cols)}"
        )

    food_df = food_df.copy()
    food_df["lookup_name"] = (
        food_df["name"].astype(str).str.strip().str.lower()
    )
    return food_df


def _normalize_food_columns(food_df: pd.DataFrame) -> pd.DataFrame:
    """Normalize alternate column names from different food datasets."""

    df = food_df.copy()
    rename_map = {}
    if "name" not in df.columns and "dish_name" in df.columns:
        rename_map["dish_name"] = "name"
    if "image_url" not in df.columns and "image_link" in df.columns:
        rename_map["image_link"] = "image_url"
    if rename_map:
        df = df.rename(columns=rename_map)

    if "protein" not in df.columns and "protein_per_person" in df.columns:
        df["protein"] = df["protein_per_person"]
    if "fat" not in df.columns and "fat_per_person" in df.columns:
        df["fat"] = df["fat_per_person"]
    if "carb" not in df.columns:
        # Some datasets do not include carbs explicitly.
        df["carb"] = 0.0
    if "name" not in df.columns:
        df["name"] = "unknown"

    return df


def fuzzy_find_food(label: str, food_df: pd.DataFrame, cutoff: float = 0.6) -> pd.Series | None:
    """Find best matching food row for a detected label."""

    if food_df.empty:
        return None

    normalized_label = str(label).strip().lower()
    candidates = food_df["lookup_name"].tolist()
    matches = get_close_matches(normalized_label, candidates, n=1, cutoff=cutoff)
    if not matches:
        return None

    matched_name = matches[0]
    matched_rows = food_df[food_df["lookup_name"] == matched_name]
    if matched_rows.empty:
        return None
    return matched_rows.iloc[0]
