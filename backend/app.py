from fastapi import FastAPI, File, UploadFile, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os
import json
import uuid
import time
import bcrypt
import jwt

from database import engine, Base, get_db
import models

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

# JWT Setup
SECRET_KEY = "your-secret-key-keep-it-secret"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 # 1 week

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "model.h5")

model = tf.keras.models.load_model(MODEL_PATH)

CLASS_NAMES = ["Blackheads", "Cyst", "Papules", "Pustules", "Whiteheads"]

# Metadata per class: maps model class → (acne_type_label, severity, recommendations)
CLASS_META = {
    "Blackheads": {
        "acneType": "Comedonal Acne",
        "severity": "Mild",
        "recommendations": [
            "Use salicylic acid cleanser (2%) twice daily",
            "Apply benzoyl peroxide gel (2.5-5%) to affected areas",
            "Use non-comedogenic moisturizer",
            "Consider retinoid cream (prescription)",
            "Avoid picking or squeezing comedones",
        ],
    },
    "Whiteheads": {
        "acneType": "Comedonal Acne",
        "severity": "Mild",
        "recommendations": [
            "Use salicylic acid cleanser (2%) twice daily",
            "Apply benzoyl peroxide gel (2.5-5%) to affected areas",
            "Use non-comedogenic moisturizer",
            "Consider retinoid cream (prescription)",
            "Avoid picking or squeezing comedones",
        ],
    },
    "Papules": {
        "acneType": "Inflammatory Acne",
        "severity": "Moderate",
        "recommendations": [
            "Use benzoyl peroxide wash (5-10%)",
            "Apply topical antibiotic (clindamycin or erythromycin)",
            "Consider oral antibiotics (consult dermatologist)",
            "Use oil-free, non-comedogenic products",
            "Apply ice to reduce inflammation",
            "Avoid touching or picking lesions",
        ],
    },
    "Pustules": {
        "acneType": "Inflammatory Acne",
        "severity": "Moderate",
        "recommendations": [
            "Use benzoyl peroxide wash (5-10%)",
            "Apply topical antibiotic (clindamycin or erythromycin)",
            "Consider oral antibiotics (consult dermatologist)",
            "Use oil-free, non-comedogenic products",
            "Apply ice to reduce inflammation",
            "Avoid touching or picking lesions",
        ],
    },
    "Cyst": {
        "acneType": "Cystic Acne",
        "severity": "Severe",
        "recommendations": [
            "Consult dermatologist immediately",
            "Consider isotretinoin (Accutane) - prescription only",
            "Use gentle, fragrance-free cleanser",
            "Apply warm compress to reduce pain",
            "Avoid harsh scrubbing or exfoliation",
            "Consider cortisone injections for large cysts",
        ],
    },
}

def preprocess_image(image: Image.Image):
    image = image.resize((224,224))
    image = np.array(image) / 255.0
    image = np.expand_dims(image, axis=0)
    return image

# Pydantic models for API
class UserCreate(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class ScanCreate(BaseModel):
    image_data: str
    acneType: str
    severity: str
    confidence: float
    recommendations: list[str]

# Auth Utils
def get_password_hash(password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password, hashed_password):
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def create_access_token(data: dict):
    to_encode = data.copy()
    to_encode.update({"exp": time.time() + (ACCESS_TOKEN_EXPIRE_MINUTES * 60)})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(token: str, db: Session):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            return None
    except jwt.PyJWTError:
        return None
    user = db.query(models.User).filter(models.User.id == user_id).first()
    return user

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

    processed = preprocess_image(image)

    preds = model.predict(processed)
    class_index = np.argmax(preds)

    class_name = CLASS_NAMES[class_index]
    meta = CLASS_META[class_name]

    return {
        "prediction": class_name,
        "confidence": float(preds[0][class_index]),
        "acneType": meta["acneType"],
        "severity": meta["severity"],
        "recommendations": meta["recommendations"],
    }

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
