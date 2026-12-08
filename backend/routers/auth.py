import base64, hashlib, hmac, json, os, time
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session
from .database import get_db
from .models import User

router = APIRouter(prefix='/auth', tags=['authentication'])
bearer = HTTPBearer(auto_error=False)
SECRET = os.getenv('MEDICARE_SECRET', 'change-this-local-development-secret-2026').encode()

def _b64(data): return base64.urlsafe_b64encode(data).rstrip(b'=').decode()
def _token(user):
    payload = _b64(json.dumps({'sub': user.id, 'email': user.email, 'exp': int(time.time())+60*60*24*7}).encode())
    sig = _b64(hmac.new(SECRET, payload.encode(), hashlib.sha256).digest())
    return payload+'.'+sig

def current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(get_db)):
    if not credentials: raise HTTPException(401, 'Please log in to continue')
    try:
        payload, signature = credentials.credentials.split('.')
        expected = _b64(hmac.new(SECRET, payload.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(signature, expected): raise ValueError()
        data = json.loads(base64.urlsafe_b64decode(payload + '='*((4-len(payload)%4)%4)))
        if data['exp'] < time.time(): raise ValueError()
        user = db.get(User, int(data['sub']))
        if not user: raise ValueError()
        return user
    except Exception: raise HTTPException(401, 'Session expired. Please log in again')

class RegisterBody(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: str
    password: str = Field(min_length=8, max_length=128)
    @field_validator("email")
    @classmethod
    def valid_email(cls, value):
        value=value.strip().lower()
        if "@" not in value or "." not in value.rsplit("@",1)[-1]: raise ValueError("Enter a valid email address")
        return value
class LoginBody(BaseModel):
    email: str
    password: str
    @field_validator("email")
    @classmethod
    def valid_email(cls, value):
        value=value.strip().lower()
        if "@" not in value or "." not in value.rsplit("@",1)[-1]: raise ValueError("Enter a valid email address")
        return value

def _hash(password, salt=None):
    salt = salt or os.urandom(16)
    digest = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 310000)
    return _b64(salt)+'.'+_b64(digest)
def _verify(password, stored):
    try:
        salt, digest = stored.split('.')
        raw_salt=base64.urlsafe_b64decode(salt+'='*((4-len(salt)%4)%4))
        check=hashlib.pbkdf2_hmac('sha256',password.encode(),raw_salt,310000)
        return hmac.compare_digest(_b64(check),digest)
    except Exception: return False

@router.post('/register')
def register(body: RegisterBody, db: Session=Depends(get_db)):
    email=body.email.lower().strip()
    if db.query(User).filter(User.email==email).first(): raise HTTPException(409,'An account with this email already exists')
    user=User(name=body.name.strip(), email=email, password_hash=_hash(body.password))
    db.add(user); db.commit(); db.refresh(user)
    return {'access_token':_token(user),'token_type':'bearer','user':{'id':user.id,'name':user.name,'email':user.email}}

@router.post('/login')
def login(body: LoginBody, db: Session=Depends(get_db)):
    user=db.query(User).filter(User.email==body.email.lower().strip()).first()
    if not user or not _verify(body.password,user.password_hash): raise HTTPException(401,'Incorrect email or password')
    return {'access_token':_token(user),'token_type':'bearer','user':{'id':user.id,'name':user.name,'email':user.email}}

@router.get('/me')
def me(user: User=Depends(current_user)):
    return {'id':user.id,'name':user.name,'email':user.email}
