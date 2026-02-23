from db import SessionLocal, Police

db = SessionLocal()
print(db.query(Police).all())
