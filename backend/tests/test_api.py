from datetime import datetime
from types import ModuleType, SimpleNamespace
import importlib
import os
import sys

from fastapi.testclient import TestClient

from auth import create_token
from db import SessionLocal, Violation


def _install_lightweight_stubs():
    ultralytics = ModuleType("ultralytics")

    class FakeYOLO:
        names = {0: "person", 67: "cell phone"}

        def __init__(self, *_args, **_kwargs):
            pass

        def __call__(self, _img):
            return [SimpleNamespace(boxes=[])]

    ultralytics.YOLO = FakeYOLO
    sys.modules["ultralytics"] = ultralytics

    easyocr = ModuleType("easyocr")

    class FakeReader:
        def __init__(self, *_args, **_kwargs):
            pass

        def readtext(self, _img):
            return []

    easyocr.Reader = FakeReader
    sys.modules["easyocr"] = easyocr

    cv2 = ModuleType("cv2")

    class FakeBuffer:
        def tobytes(self):
            return b""

    class FakeVideoCapture:
        def __init__(self, *_args, **_kwargs):
            pass

        def read(self):
            return False, None

    cv2.VideoCapture = FakeVideoCapture
    cv2.COLOR_BGR2GRAY = 0
    cv2.FONT_HERSHEY_SIMPLEX = 0
    cv2.cvtColor = lambda img, _code: img
    cv2.bilateralFilter = lambda img, *_args: img
    cv2.rectangle = lambda *_args, **_kwargs: None
    cv2.putText = lambda *_args, **_kwargs: None
    cv2.resize = lambda frame, _size: frame
    cv2.imencode = lambda _ext, _frame: (True, FakeBuffer())
    cv2.imwrite = lambda *_args, **_kwargs: True
    cv2.imread = lambda *_args, **_kwargs: None
    sys.modules["cv2"] = cv2


def _import_main_module():
    _install_lightweight_stubs()
    if "main" in sys.modules:
        return importlib.reload(sys.modules["main"])
    return importlib.import_module("main")


def _seed_violation():
    db = SessionLocal()
    violation = Violation(
        violation="No Helmet",
        confidence=0.91,
        lat=12.97,
        lng=77.59,
        number_plate="KA01AB1234",
        fine=500,
        status="Pending",
        image_path="uploads/test.jpg",
        created_at=datetime.now(),
    )
    db.add(violation)
    db.commit()
    db.refresh(violation)
    vid = violation.id
    db.close()
    return vid


def _delete_violation(vid):
    db = SessionLocal()
    record = db.query(Violation).filter(Violation.id == vid).first()
    if record:
        db.delete(record)
        db.commit()
    db.close()


def test_public_violations_returns_list():
    main = _import_main_module()
    client = TestClient(main.app)

    response = client.get("/public/violations")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_violations_requires_valid_police_token():
    main = _import_main_module()
    client = TestClient(main.app)

    response = client.get("/violations", headers={"token": "invalid-token"})

    assert response.status_code == 401


def test_violations_returns_data_for_valid_police_token():
    main = _import_main_module()
    client = TestClient(main.app)
    token = create_token({"role": "police", "id": 1})

    response = client.get("/violations", headers={"token": token})

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_challan_pdf_and_excel_export_endpoints():
    main = _import_main_module()
    client = TestClient(main.app)
    vid = _seed_violation()

    pdf_response = client.get(f"/challan/{vid}/pdf")
    excel_response = client.get("/export/excel")

    assert pdf_response.status_code == 200
    assert "application/pdf" in pdf_response.headers.get("content-type", "")
    assert excel_response.status_code == 200
    content_disposition = excel_response.headers.get("content-disposition", "")
    assert "traffic_violations.xlsx" in content_disposition

    pdf_path = os.path.join("uploads", f"echallan_{vid}.pdf")
    if os.path.exists(pdf_path):
        os.remove(pdf_path)
    _delete_violation(vid)
