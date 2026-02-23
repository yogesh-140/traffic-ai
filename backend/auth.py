# auth.py
from fastapi import APIRouter, Header, HTTPException
from jose import jwt
from datetime import datetime, timedelta

router = APIRouter()

SECRET = "supersecret123"
ALGO = "HS256"

# ================= JWT =================
def create_token(data):
    data["exp"] = datetime.utcnow() + timedelta(hours=6)
    return jwt.encode(data, SECRET, algorithm=ALGO)

def decode_token(token):
    return jwt.decode(token, SECRET, algorithms=[ALGO])

# ================= POLICE LOGIN =================
@router.post("/auth/police/login")
def police_login(data: dict):
    if data["username"] != "admin" or data["password"] != "1234":
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_token({"role": "police", "id": 1})
    return {"token": token}

# ================= CITIZEN LOGIN =================
# Demo citizen account
CITIZEN_USER = {
    "email": "citizen@gmail.com",
    "password": "1234"
}

@router.post("/auth/citizen/login")
def citizen_login(data: dict):
    if (
        data["email"] != CITIZEN_USER["email"] or
        data["password"] != CITIZEN_USER["password"]
    ):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_token({"role": "citizen", "email": data["email"]})
    return {"token": token}

# ================= DEPENDENCY =================
def police_only(token: str = Header()):
    try:
        data = decode_token(token)
        if data["role"] != "police":
            raise Exception()
        return data
    except:
        raise HTTPException(status_code=401, detail="Unauthorized")
