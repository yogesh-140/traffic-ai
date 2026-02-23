from passlib.hash import bcrypt
from db import SessionLocal, Police

db = SessionLocal()
db.add(Police(
    username="admin",
    password=bcrypt.hash("1234")
))
db.commit()
db.close()
