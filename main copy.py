import os
from dotenv import load_dotenv
import joblib
import numpy as np
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime

# 1. Database Configuration (PostgreSQL)
load_dotenv()

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL") 

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# 2. Database Model
class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    luas_bangunan = Column(Float, nullable=False)
    luas_tanah = Column(Float, nullable=False)
    kamar_tidur = Column(Integer, nullable=False)
    kamar_mandi = Column(Integer, nullable=False)
    garasi = Column(Integer, nullable=False)
    harga_estimasi = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

# 3. Pydantic Schemas
class HouseFeaturesRequest(BaseModel):
    LB: float
    LT: float
    KT: int
    KM: int
    GRS: int

    class Config:
        json_schema_extra = {
            "example": {
                "LB": 120.0,
                "LT": 150.0,
                "KT": 3,
                "KM": 2,
                "GRS": 1
            }
        }

class HousePredictionResponse(BaseModel):
    harga_estimasi: float

class HistoryResponse(BaseModel):
    id: int
    luas_bangunan: float
    luas_tanah: float
    kamar_tidur: int
    kamar_mandi: int
    garasi: int
    harga_estimasi: float
    created_at: datetime

    class Config:
        from_attributes = True

# 4. FastAPI Init & CORS
app = FastAPI(title="House Price Prediction API", description="API untuk prediksi harga rumah")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 5. Load ML Model
MODEL_PATH = "model_harga_rumah_rf.pkl"
try:
    model = joblib.load(MODEL_PATH)
except FileNotFoundError:
    model = None
    print(f"WARNING: File model '{MODEL_PATH}' tidak ditemukan di direktori!")

# 6. Database Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Membuat tabel database otomatis saat aplikasi dijalankan (jika belum ada)
@app.on_event("startup")
def startup_event():
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as e:
        print(f"Warning: Tidak bisa terhubung ke database. Pastikan PostgreSQL berjalan. {e}")

# 7. Endpoints
@app.get("/")
def read_root():
    return {"message": "House Price Prediction API is running!"}

@app.post("/predict", response_model=HousePredictionResponse)
def predict_price(features: HouseFeaturesRequest, db: Session = Depends(get_db)):
    if model is None:
        raise HTTPException(
            status_code=503, 
            detail="Model Machine Learning tidak tersedia. Pastikan file model_harga_rumah.pkl berada di root direktori."
        )
    
    try:
        # Format input feature: array 2D
        input_data = np.array([[features.LB, features.LT, features.KT, features.KM, features.GRS]])
        
        # Prediksi harga menggunakan model ML
        prediction = model.predict(input_data)[0]
        
        # Simpan ke dalam Database PostgreSQL
        history_record = PredictionHistory(
            luas_bangunan=features.LB,
            luas_tanah=features.LT,
            kamar_tidur=features.KT,
            kamar_mandi=features.KM,
            garasi=features.GRS,
            harga_estimasi=float(prediction)
        )
        db.add(history_record)
        db.commit()
        db.refresh(history_record)
        
        return HousePredictionResponse(harga_estimasi=float(prediction))
        
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=f"Input data tidak valid: {str(ve)}")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan saat memproses prediksi: {str(e)}")

@app.get("/history", response_model=list[HistoryResponse])
def get_prediction_history(db: Session = Depends(get_db)):
    try:
        results = db.query(PredictionHistory).order_by(PredictionHistory.created_at.desc()).all()
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal mengambil riwayat: {str(e)}")