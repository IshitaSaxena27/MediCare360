from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .database import get_db
from .models import Profile, User
from .auth import current_user
from .schemas import ProfileResponse, ProfileUpdate
router=APIRouter(prefix="/profile",tags=["profile"])
@router.get("/",response_model=ProfileResponse)
def get_profile(db:Session=Depends(get_db), user:User=Depends(current_user)):
 p=db.query(Profile).filter(Profile.user_id==user.id).first()
 if p:return p
 return ProfileResponse(id=None,name=user.name,age=None,height=None,weight=None,gender="",conditions="",allergies="")
@router.post("/",response_model=ProfileResponse)
def save_profile(payload:ProfileUpdate,db:Session=Depends(get_db),user:User=Depends(current_user)):
 p=db.query(Profile).filter(Profile.user_id==user.id).first(); values=payload.model_dump()
 if p is None:p=Profile(user_id=user.id,**values);db.add(p)
 else:
  for k,v in values.items():setattr(p,k,v)
 db.commit();db.refresh(p);return p
