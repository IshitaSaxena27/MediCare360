from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .database import get_db
from .models import Medication, User
from .auth import current_user
from .schemas import MedicationCreate, MedicationResponse
router=APIRouter(prefix="/medications",tags=["medications"])
@router.get("/",response_model=list[MedicationResponse])
def get_medications(db:Session=Depends(get_db),user:User=Depends(current_user)):
 return db.query(Medication).filter(Medication.user_id==user.id).order_by(Medication.id.desc()).all()
@router.post("/",response_model=MedicationResponse)
def add_medication(payload:MedicationCreate,db:Session=Depends(get_db),user:User=Depends(current_user)):
 m=Medication(user_id=user.id,**payload.model_dump());db.add(m);db.commit();db.refresh(m);return m
