from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    hashed_password = Column(String)

    scans = relationship("Scan", back_populates="user")

class Scan(Base):
    __tablename__ = "scans"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"))
    timestamp = Column(Integer)
    image_data = Column(String)
    acne_type = Column(String)
    severity = Column(String)
    confidence = Column(Float)
    recommendations = Column(String) # Stored as JSON string

    user = relationship("User", back_populates="scans")
