from fastapi import FastAPI, File, UploadFile, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from PIL import Image
import io
import json
import uuid
import time
from services import prediction_service

from database import engine, Base, get_db
import models

from schemas import UserCreate, UserLogin, ScanCreate
from service.auth_service import get_password_hash, verify_password, create_access_token, get_current_user

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI()

# Allow the Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def get_user_from_header(authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid token")
    token = authorization.split(" ")[1]
    user = get_current_user(token, db)
    if not user:
        raise HTTPException(status_code=401, detail="User not found or token expired")
    return user

@app.get("/")
def home():
    return {"message" : "Welcome to Acne API"}

@app.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    hashed_pwd = get_password_hash(user.password)
    
    new_user = models.User(id=user_id, email=user.email, name=user.name, hashed_password=hashed_pwd)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    token = create_access_token(data={"sub": user_id})
    return {"user": {"id": new_user.id, "email": new_user.email, "name": new_user.name}, "token": token}

@app.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid email or password")
    
    token = create_access_token(data={"sub": db_user.id})
    return {"user": {"id": db_user.id, "email": db_user.email, "name": db_user.name}, "token": token}

@app.get("/users/me")
def read_users_me(current_user: models.User = Depends(get_user_from_header)):
    return {"id": current_user.id, "email": current_user.email, "name": current_user.name}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    contents = await file.read()
    image = Image.open(io.BytesIO(contents)).convert("RGB")

    prediction = prediction_service.predict_acne(image)
    return prediction

@app.post("/scans")
def save_scan(scan: ScanCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_user_from_header)):
    scan_id = str(uuid.uuid4())
    new_scan = models.Scan(
        id=scan_id,
        user_id=current_user.id,
        timestamp=int(time.time() * 1000),
        image_data=scan.image_data,
        acne_type=scan.acneType,
        severity=scan.severity,
        confidence=scan.confidence,
        recommendations=json.dumps(scan.recommendations)
    )
    db.add(new_scan)
    db.commit()
    db.refresh(new_scan)
    
    return {
        "id": new_scan.id,
        "userId": new_scan.user_id,
        "timestamp": new_scan.timestamp,
        "imageData": new_scan.image_data,
        "acneType": new_scan.acne_type,
        "severity": new_scan.severity,
        "confidence": new_scan.confidence,
        "recommendations": json.loads(new_scan.recommendations)
    }

@app.get("/scans")
def get_scans(db: Session = Depends(get_db), current_user: models.User = Depends(get_user_from_header)):
    scans = db.query(models.Scan).filter(models.Scan.user_id == current_user.id).order_by(models.Scan.timestamp.desc()).all()
    
    result = []
    for s in scans:
        result.append({
            "id": s.id,
            "userId": s.user_id,
            "timestamp": s.timestamp,
            "imageData": s.image_data,
            "acneType": s.acne_type,
            "severity": s.severity,
            "confidence": s.confidence,
            "recommendations": json.loads(s.recommendations)
        })
    return result

@app.get("/scans/{scan_id}")
def get_scan(scan_id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_user_from_header)):
    scan = db.query(models.Scan).filter(models.Scan.id == scan_id, models.Scan.user_id == current_user.id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
        
    return {
        "id": scan.id,
        "userId": scan.user_id,
        "timestamp": scan.timestamp,
        "imageData": scan.image_data,
        "acneType": scan.acne_type,
        "severity": scan.severity,
        "confidence": scan.confidence,
        "recommendations": json.loads(scan.recommendations)
    }
