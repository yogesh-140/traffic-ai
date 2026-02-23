from passlib.hash import pbkdf2_sha256
from db import SessionLocal, Police

db = SessionLocal()

# delete old users
db.query(Police).delete()

# create fresh police user
db.add(Police(
    username="admin",
    password=pbkdf2_sha256.hash("1234")
))

db.commit()
db.close()

print("Police user reset successfully")
