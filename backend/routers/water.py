from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .auth import current_user
from .database import get_db
from .models import User, WaterIntake
from .schemas import WaterIntakeResponse, WaterIntakeUpdate

router = APIRouter(prefix="/water", tags=["water"])


@router.get("/", response_model=WaterIntakeResponse)
def get_water(day: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    record = db.query(WaterIntake).filter(
        WaterIntake.user_id == user.id,
        WaterIntake.day == day
    ).first()
    if record:
        return record
    return {"day": day, "glasses": 0, "target_glasses": 8}


@router.post("/", response_model=WaterIntakeResponse)
def save_water(payload: WaterIntakeUpdate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    record = db.query(WaterIntake).filter(
        WaterIntake.user_id == user.id,
        WaterIntake.day == payload.day
    ).first()
    if record is None:
        record = WaterIntake(user_id=user.id, **payload.model_dump())
        db.add(record)
    else:
        record.glasses = payload.glasses
        record.target_glasses = payload.target_glasses
    db.commit()
    db.refresh(record)
    return record
