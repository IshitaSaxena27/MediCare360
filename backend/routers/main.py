from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from . import profile, health, medications, auth, water
from .database import Base, engine, get_db
from .models import Profile, User
from .auth import current_user
from dataset_service import (
    get_dataset_summary,
    get_dataset_preview,
    search_foods,
    get_numeric_analytics,
    load_dataset,
    clean_value,
)

Base.metadata.create_all(bind=engine)

# Safe, additive migrations for existing SQLite installations.
with engine.begin() as connection:
    migrations = {
        "profiles": {
            "user_id": "INTEGER REFERENCES users(id)"
        },
        "health_readings": {
            "user_id": "INTEGER REFERENCES users(id)",
            "secondary_value": "REAL",
            "unit": "VARCHAR(40) NOT NULL DEFAULT ''",
            "context": "VARCHAR(60) NOT NULL DEFAULT ''",
        },
        "medications": {
            "user_id": "INTEGER REFERENCES users(id)"
        },
    }
    existing_tables = set(inspect(engine).get_table_names())
    for table, columns_to_add in migrations.items():
        if table not in existing_tables:
            continue
        existing_columns = {column["name"] for column in inspect(engine).get_columns(table)}
        for column_name, column_type in columns_to_add.items():
            if column_name not in existing_columns:
                connection.execute(text(
                    f"ALTER TABLE {table} ADD COLUMN {column_name} {column_type}"
                ))

app = FastAPI(
    title="MediCare360 API",
    description="Personal Healthcare Management and Monitoring System",
    version="2.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(health.router)
app.include_router(medications.router)
app.include_router(water.router)


@app.get("/")
def home():
    return {"application": "MediCare360", "status": "running", "version": "2.1.0"}


@app.get("/dashboard")
def dashboard():
    return {
        "application": "MediCare360",
        "modules": [
            "Personal Health Profile", "Medication Manager", "Vital Monitoring",
            "Nutrition Explorer", "Sleep Tracking", "Water Tracking", "Health Reports"
        ]
    }


@app.get("/datasets")
def datasets():
    return get_dataset_summary()


@app.get("/datasets/{key}/preview")
def dataset_preview(key: str, limit: int = 10):
    try:
        return get_dataset_preview(key, min(max(limit, 1), 100))
    except (ValueError, FileNotFoundError) as error:
        raise HTTPException(status_code=404, detail=str(error))


@app.get("/datasets/{key}/analytics")
def dataset_analytics(key: str):
    try:
        return get_numeric_analytics(key)
    except (ValueError, FileNotFoundError) as error:
        raise HTTPException(status_code=404, detail=str(error))


@app.get("/nutrition/search")
def nutrition_search(q: str):
    return search_foods(q)


@app.get("/nutrition/recommendations")
def nutrition_recommendations(
    db: Session = Depends(get_db),
    user: User = Depends(current_user)
):
    profile_record = db.query(Profile).filter(Profile.user_id == user.id).first()
    if not profile_record:
        return {
            "needs_profile": True,
            "bmi": None,
            "bmi_category": "Profile needed",
            "conditions": [],
            "guidance": ["Complete your personal health profile to see suggestions based on your details."],
            "foods": []
        }

    bmi = None
    bmi_category = "Not available"
    if profile_record.height and profile_record.weight and profile_record.height > 0:
        bmi = round(profile_record.weight / ((profile_record.height / 100) ** 2), 1)
        if profile_record.age and profile_record.age >= 18:
            if bmi < 18.5:
                bmi_category = "Below adult reference range"
            elif bmi < 25:
                bmi_category = "Within adult reference range"
            elif bmi < 30:
                bmi_category = "Above adult reference range"
            else:
                bmi_category = "Higher adult BMI range"
        else:
            bmi_category = "BMI needs age-specific interpretation"

    conditions_text = (profile_record.conditions or "").lower()
    has_bp = any(term in conditions_text for term in ("blood pressure", "hypertension", "high bp", "bp"))
    has_diabetes = any(term in conditions_text for term in ("diabetes", "blood sugar"))
    guidance = [
        "Build meals around a variety of vegetables, pulses, whole grains and suitable protein sources.",
        "Use serving sizes and preparation methods that fit your own needs; dataset calories are estimates."
    ]
    if bmi is not None and profile_record.age and profile_record.age >= 18:
        if bmi >= 25:
            guidance.insert(0, "If weight management is your goal, discuss a sustainable portion plan with a registered dietitian rather than following a crash diet.")
        elif bmi < 18.5:
            guidance.insert(0, "If you are trying to gain weight, ask a dietitian about nutrient-dense meals and an appropriate plan.")
        else:
            guidance.insert(0, "Your adult BMI is within the commonly used reference range; focus on balanced meals and sustainable habits.")
    if has_bp:
        guidance.append("For a blood-pressure concern, favour fresh, minimally processed meals and discuss your personal sodium target with your clinician. This food dataset does not report sodium.")
    if has_diabetes:
        guidance.append("For diabetes or blood-sugar concerns, consider carbohydrate portions and pair carbohydrate foods with fibre and protein; follow your clinician's individual plan.")

    if bmi is not None and profile_record.age and profile_record.age >= 18 and bmi >= 25:
        preferred_names = ["Idli", "Sambar", "Moong dal", "Masoor dal", "Roti", "Dosa", "Dal tadka"]
        recommendation_focus = "Balanced, portion-aware ideas to discuss if weight management is your goal"
    elif bmi is not None and profile_record.age and profile_record.age >= 18 and bmi < 18.5:
        preferred_names = ["Rajma chawal", "Palak paneer", "Paneer tikka", "Soya chaap", "Chana masala", "Moong dal"]
        recommendation_focus = "Nutrient-dense meal ideas to discuss if healthy weight gain is your goal"
    else:
        preferred_names = ["Moong dal", "Palak paneer", "Roti", "Sambar", "Rajma chawal", "Idli", "Chana masala"]
        recommendation_focus = "Balanced meal ideas for variety"
    foods = []
    try:
        df = load_dataset("indian_food")
        dish_col = "dish"
        for name in preferred_names:
            matches = df[df[dish_col].astype(str).str.lower() == name.lower()]
            if matches.empty:
                continue
            row = matches.iloc[0].to_dict()
            foods.append({
                "food_name": str(row.get("dish", name)),
                "serving": clean_value(row.get("serving")),
                "calories": clean_value(row.get("kcal")),
                "protein_g": clean_value(row.get("protein_g")),
                "family": clean_value(row.get("family")),
                "source": "Indian Food Dataset"
            })
    except Exception:
        foods = []

    return {
        "needs_profile": False,
        "bmi": bmi,
        "bmi_category": bmi_category,
        "conditions": [label for flag, label in ((has_bp, "Blood pressure"), (has_diabetes, "Diabetes / blood sugar")) if flag],
        "guidance": guidance,
        "foods": foods,
        "recommendation_focus": recommendation_focus,
        "disclaimer": "Educational food ideas only, not a prescribed diet. Dataset values may vary by recipe and serving; consult a registered dietitian or clinician for condition-specific advice."
    }
