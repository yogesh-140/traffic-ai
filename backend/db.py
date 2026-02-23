from sqlalchemy import Column, Integer, String, Float, DateTime, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

# ================= DATABASE =================
DATABASE_URL = "sqlite:///violations.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

# ================= VIOLATIONS TABLE =================
class Violation(Base):
    __tablename__ = "violations"

    id = Column(Integer, primary_key=True, index=True)
    violation = Column(String)
    confidence = Column(Float)
    lat = Column(Float)
    lng = Column(Float)
    number_plate = Column(String)
    fine = Column(Integer)
    status = Column(String)
    image_path = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

# ================= POLICE TABLE =================
class Police(Base):
    __tablename__ = "police"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True)
    password = Column(String)   # hashed password
    created_at = Column(DateTime, default=datetime.utcnow)

# ================= CITIZEN TABLE =================
class Citizen(Base):
    __tablename__ = "citizens"

    id = Column(Integer, primary_key=True, index=True)
    phone = Column(String, unique=True)
    created_at = Column(DateTime, default=datetime.utcnow)

# ================= CREATE TABLES =================
Base.metadata.create_all(bind=engine)
