import sqlite3

conn = sqlite3.connect("violations.db")
cur = conn.cursor()

cur.execute("ALTER TABLE violations ADD COLUMN fine INTEGER DEFAULT 0")

conn.commit()
conn.close()
