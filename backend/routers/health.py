from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .database import get_db
from .models import HealthReading, User
from .auth import current_user
from .schemas import HealthReadingCreate, HealthReadingResponse
router=APIRouter(prefix="/health",tags=["health"])
@router.get("/",response_model=list[HealthReadingResponse])
def get_readings(db:Session=Depends(get_db),user:User=Depends(current_user)):
 return db.query(HealthReading).filter(HealthReading.user_id==user.id).order_by(HealthReading.created_at.desc(),HealthReading.id.desc()).all()
@router.post("/",response_model=HealthReadingResponse)
def add_reading(payload:HealthReadingCreate,db:Session=Depends(get_db),user:User=Depends(current_user)):
 r=HealthReading(user_id=user.id,**payload.model_dump());db.add(r);db.commit();db.refresh(r);return r
