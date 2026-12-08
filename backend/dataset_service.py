
from pathlib import Path
import pandas as pd  # type: ignore
import re

DATASET_DIR = Path(__file__).parent / "datasets"

DATASETS = {
    "diabetes": {
        "name": "Diabetes Health Indicators",
        "description": "Population-level diabetes and health indicator research data.",
        "file": "diabetes_012_health_indicators_BRFSS2015.csv",
        "category": "Research"
    },
    "vitals": {
        "name": "Human Vital Signs",
        "description": "Vital-sign measurements for monitoring and analysis.",
        "file": "Human_vital_signs_R.csv",
        "category": "Health Monitoring"
    },
    "indian_food": {
        "name": "Indian Food Dataset",
        "description": "Indian dishes and their food characteristics.",
        "file": "katori-indian-food-dataset.csv",
        "category": "Nutrition"
    },
    "nutrients": {
        "name": "Food Nutrients Database",
        "description": "Food nutrient information for nutrition analysis.",
        "file": "nutrients_csvfile.csv",
        "category": "Nutrition"
    },
    "sleep": {
        "name": "Sleep Health and Lifestyle",
        "description": "Sleep patterns, lifestyle and health indicators.",
        "file": "Sleep_health_and_lifestyle_dataset.csv",
        "category": "Lifestyle"
    }
}


def load_dataset(key):
    if key not in DATASETS:
        raise ValueError("Unknown dataset")

    path = DATASET_DIR / DATASETS[key]["file"]

    if not path.exists():
        raise FileNotFoundError(
            f"Dataset not found: {path.name}"
        )

    errors = []

    for encoding in ["utf-8", "utf-8-sig", "latin1"]:
        try:
            return pd.read_csv(path, encoding=encoding)
        except Exception as error:
            errors.append(str(error))

    raise ValueError("Unable to read CSV: " + " | ".join(errors))


def clean_value(value):
    if pd.isna(value):
        return None

    if hasattr(value, "item"):
        value = value.item()

    if isinstance(value, (int, float, str, bool)):
        return value

    return str(value)


def get_dataset_summary():
    results = []

    for key, config in DATASETS.items():
        path = DATASET_DIR / config["file"]

        item = {
            "key": key,
            "name": config["name"],
            "description": config["description"],
            "category": config["category"],
            "available": False,
            "rows": 0,
            "columns": 0,
            "column_names": [],
            "error": None
        }

        if path.exists():
            try:
                df = load_dataset(key)

                item.update({
                    "available": True,
                    "rows": int(len(df)),
                    "columns": int(len(df.columns)),
                    "column_names": list(df.columns)
                })

            except Exception as error:
                item["error"] = str(error)
        else:
            item["error"] = "CSV file not found"

        results.append(item)

    return results


def get_dataset_preview(key, limit=10):
    df = load_dataset(key)

    records = [
        {
            str(column): clean_value(value)
            for column, value in row.items()
        }
        for row in df.head(limit).to_dict(orient="records")
    ]

    return {
        "name": DATASETS[key]["name"],
        "total_rows": int(len(df)),
        "columns": list(df.columns),
        "records": records
    }


def normalize_column(column):
    return re.sub(
        r"[^a-z0-9]",
        "",
        str(column).lower()
    )


def search_foods(query, limit=30):
    query = query.strip().lower()

    if not query:
        return []

    results = []

    for key in ["indian_food", "nutrients"]:
        try:
            df = load_dataset(key)
        except Exception:
            continue

        name_columns = [
            column for column in df.columns
            if any(word in normalize_column(column)
                   for word in ["food", "name", "dish", "item"])
        ]

        if not name_columns:
            name_columns = [df.columns[0]]

        name_column = name_columns[0]

        matches = df[
            df[name_column]
            .astype(str)
            .str.lower()
            .str.contains(query, na=False)
        ].head(limit)

        for row in matches.to_dict(orient="records"):
            record = {
                str(k): clean_value(v)
                for k, v in row.items()
            }

            results.append({
                "dataset": key,
                "food_name": str(row.get(name_column, "")),
                "details": record
            })

            if len(results) >= limit:
                return results

    return results


def get_numeric_analytics(key):
    df = load_dataset(key)

    numeric = df.select_dtypes(include="number")

    result = []

    for column in numeric.columns:
        series = numeric[column].dropna()

        if len(series) == 0:
            continue

        result.append({
            "column": str(column),
            "count": int(len(series)),
            "average": round(float(series.mean()), 2),
            "minimum": round(float(series.min()), 2),
            "maximum": round(float(series.max()), 2)
        })

    return result
