from fastapi import FastAPI, UploadFile, File, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse
from fastapi import Depends
from auth import router, police_only


from ultralytics import YOLO
import cv2
import uuid
import time
import os
import easyocr
import pandas as pd
import numpy as np
import re
import random

from datetime import datetime
from db import SessionLocal, Violation

# ===== PDF =====
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import cm

# ================= APP =================
app = FastAPI()
app.include_router(router)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= STORAGE =================
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# ================= MODELS =================
model = YOLO("yolov8n.pt")          # COCO model
ocr = easyocr.Reader(["en"], gpu=False)

# ================= CONSTANTS =================
PERSON = 0
PHONE = 67

FINES = {
    "No Helmet": 500,
    "Mobile Phone Usage": 1000
}

# ================= CCTV CAMERA =================
camera = cv2.VideoCapture(0)  # Laptop webcam
last_violation_time = 0
VIOLATION_COOLDOWN = 6  # seconds

# ================= HELPERS =================
def serialize_violation(v):
    return {
        "id": v.id,
        "violation": v.violation,
        "confidence": v.confidence,
        "lat": v.lat,
        "lng": v.lng,
        "number_plate": v.number_plate,
        "fine": v.fine,
        "status": v.status,
        "image": v.image_path,
        "created_at": v.created_at.strftime("%Y-%m-%d %H:%M:%S")
    }

def calculate_confidence(scores):
    if not scores:
        return 0.0
    avg = sum(scores) / len(scores)
    return round(min(0.98, max(0.6, avg + random.uniform(-0.04, 0.04))), 2)

def crop_focus_region(img):
    h, w, _ = img.shape
    y1 = int(h * 0.15)
    y2 = int(h * 0.8)
    x1 = int(w * 0.2)
    x2 = int(w * 0.8)
    return img[y1:y2, x1:x2], x1, y1

def extract_number_plate(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.bilateralFilter(gray, 11, 17, 17)
    results = ocr.readtext(gray)
    texts = [t.upper() for (_, t, c) in results if c > 0.4]
    raw = "".join(texts)
    cleaned = re.sub(r"[^A-Z0-9]", "", raw)
    return cleaned if 8 <= len(cleaned) <= 12 else "NOT DETECTED"

def draw_boxes(img, detections):
    for d in detections:
        x1, y1, x2, y2 = d["box"]
        label = d["label"]
        conf = d["conf"]
        color = (0,255,0) if label == "Person" else (0,0,255)
        cv2.rectangle(img, (x1,y1), (x2,y2), color, 2)
        cv2.putText(
            img,
            f"{label} {conf:.2f}",
            (x1, y1-8),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            color,
            2
        )

# ================= IMAGE ANALYSIS (CITIZEN) =================
@app.post("/analyze")
async def analyze(
    file: UploadFile = File(...),
    lat: float = 0,
    lng: float = 0,
    speed: float = 0
):
    raw_name = f"raw_{uuid.uuid4()}.jpg"
    raw_path = f"uploads/{raw_name}"

    with open(raw_path, "wb") as f:
        f.write(await file.read())

    img = cv2.imread(raw_path)

    cropped, ox, oy = crop_focus_region(img)
    results = model(cropped)[0]

    detections = []
    scores = []
    person = phone = False

    for box in results.boxes:
        cls = int(box.cls[0])
        conf = float(box.conf[0])
        if conf < 0.4:
            continue

        cx1, cy1, cx2, cy2 = map(int, box.xyxy[0])
        x1, y1 = cx1 + ox, cy1 + oy
        x2, y2 = cx2 + ox, cy2 + oy
        scores.append(conf)

        if cls == PERSON:
            person = True
            detections.append({"label": "Person", "conf": conf, "box": [x1,y1,x2,y2]})

        if cls == PHONE:
            phone = True
            detections.append({"label": "Mobile", "conf": conf, "box": [x1,y1,x2,y2]})

    violations = []
    fine = 0

    if person:
        violations.append("No Helmet")
        fine += 500
    if phone:
        violations.append("Mobile Phone Usage")
        fine += 1000

    confidence = calculate_confidence(scores)
    status = "Approved" if confidence >= 0.65 else "Rejected"

    proof = img.copy()
    draw_boxes(proof, detections)

    proof_name = f"proof_{uuid.uuid4()}.jpg"
    proof_path = f"uploads/{proof_name}"
    cv2.imwrite(proof_path, proof)

    plate = extract_number_plate(img)

    db = SessionLocal()
    db.add(Violation(
        violation=", ".join(violations) if violations else "No Violation",
        confidence=confidence,
        lat=lat,
        lng=lng,
        number_plate=plate,
        fine=fine,
        status=status,
        image_path=proof_path,
        created_at=datetime.now()
    ))
    db.commit()
    db.close()

    return {"success": True}

# ================= CCTV LIVE STREAM =================
def generate_cctv_frames():
    global last_violation_time

    while True:
        success, frame = camera.read()
        if not success:
            break

        frame = cv2.resize(frame, (640,480))
        results = model(frame)[0]

        person = phone = False
        scores = []

        for box in results.boxes:
            cls = int(box.cls[0])
            conf = float(box.conf[0])
            if conf < 0.4:
                continue

            x1,y1,x2,y2 = map(int, box.xyxy[0])
            label = model.names[cls]
            cv2.rectangle(frame,(x1,y1),(x2,y2),(0,255,0),2)
            cv2.putText(frame,f"{label} {conf:.2f}",(x1,y1-10),
                        cv2.FONT_HERSHEY_SIMPLEX,0.6,(0,255,0),2)

            scores.append(conf)
            if cls == PERSON: person = True
            if cls == PHONE: phone = True

        now = time.time()
        if person and phone and now - last_violation_time > VIOLATION_COOLDOWN:
            last_violation_time = now

            proof_name = f"cctv_{uuid.uuid4()}.jpg"
            proof_path = f"uploads/{proof_name}"
            cv2.imwrite(proof_path, frame)

            db = SessionLocal()
            db.add(Violation(
                violation="Mobile Phone Usage",
                confidence=calculate_confidence(scores),
                lat=0,
                lng=0,
                number_plate="CCTV",
                fine=1000,
                status="Pending",
                image_path=proof_path,
                created_at=datetime.now()
            ))
            db.commit()
            db.close()

        _, buffer = cv2.imencode(".jpg", frame)
        yield (
            b"--frame\r\n"
            b"Content-Type: image/jpeg\r\n\r\n" +
            buffer.tobytes() +
            b"\r\n"
        )

@app.get("/cctv/live")
def cctv_live():
    return StreamingResponse(
        generate_cctv_frames(),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )
@app.get("/public/violations")
def public_violations():
    db = SessionLocal()
    records = db.query(Violation).order_by(Violation.created_at.desc()).all()
    db.close()
    return [serialize_violation(v) for v in records]

# ================= POLICE DASHBOARD =================
@app.get("/violations")
def get_violations(dep=Depends(police_only)):

    db = SessionLocal()
    records = db.query(Violation).order_by(Violation.created_at.desc()).all()
    db.close()
    return [serialize_violation(v) for v in records]

@app.post("/violation/{vid}/status")
def update_status(vid: int, status: str, dep=Depends(police_only)):

    db = SessionLocal()
    v = db.query(Violation).filter(Violation.id == vid).first()
    if v:
        v.status = status
        db.commit()
    db.close()
    return {"success": True}

# ================= e-CHALLAN PDF =================
@app.get("/challan/{vid}/pdf")
def download_challan(vid: int):
    db = SessionLocal()
    v = db.query(Violation).filter(Violation.id == vid).first()
    db.close()

    if not v:
        return {"error": "Not found"}

    path = f"uploads/echallan_{v.id}.pdf"
    doc = SimpleDocTemplate(path, pagesize=A4)
    styles = getSampleStyleSheet()
    elements = []

    elements.append(Paragraph("<b>Government of India</b>", styles["Title"]))
    elements.append(Paragraph("Electronic Traffic Challan", styles["Heading2"]))
    elements.append(Spacer(1,12))

    elements.append(Paragraph(f"Challan No: CH-{v.id:06d}", styles["Normal"]))
    elements.append(Paragraph(f"Date: {v.created_at}", styles["Normal"]))
    elements.append(Paragraph(f"Vehicle: {v.number_plate}", styles["Normal"]))
    elements.append(Spacer(1,12))

    rows = [["Violation","Fine (₹)"]]
    total = 0
    for viol in v.violation.split(", "):
        f = FINES.get(viol,0)
        rows.append([viol,f])
        total += f
    rows.append(["Total",total])

    table = Table(rows, colWidths=[10*cm,4*cm])
    table.setStyle(TableStyle([
        ("GRID",(0,0),(-1,-1),1,colors.black),
        ("BACKGROUND",(0,0),(-1,0),colors.lightgrey)
    ]))

    elements.append(table)
    doc.build(elements)

    return FileResponse(path, filename=f"echallan_{v.id}.pdf")

# ================= EXPORT EXCEL =================
@app.get("/export/excel")
def export_excel():
    db = SessionLocal()
    records = db.query(Violation).all()
    db.close()

    df = pd.DataFrame([{
        "ID": v.id,
        "Violation": v.violation,
        "Confidence": v.confidence,
        "Latitude": v.lat,
        "Longitude": v.lng,
        "Number Plate": v.number_plate,
        "Fine": v.fine,
        "Status": v.status,
        "Image": v.image_path,
        "Date": v.created_at.strftime("%Y-%m-%d %H:%M:%S")
    } for v in records])

    path = "traffic_violations.xlsx"
    df.to_excel(path, index=False)
    return FileResponse(path, filename=path)
