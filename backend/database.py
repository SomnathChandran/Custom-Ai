import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/finance_chat_db")
FALLBACK_SQLITE = os.getenv("FALLBACK_SQLITE", "True").lower() in ("true", "1", "yes")

engine = None
SessionLocal = None
ACTIVE_DB_TYPE = "postgresql"

try:
    # Attempt connecting to PostgreSQL with a 2-second timeout so fallback is instant if inactive
    temp_engine = create_engine(
        DATABASE_URL, 
        pool_pre_ping=True,
        connect_args={"connect_timeout": 2}
    )
    with temp_engine.connect() as conn:
        pass
    engine = temp_engine
    ACTIVE_DB_TYPE = "postgresql"
    print("[Database] Successfully connected to PostgreSQL.")
except Exception as e:
    if FALLBACK_SQLITE:
        print(f"[Database] PostgreSQL unavailable ({e}). Using SQLite fallback for immediate operation.")
        sqlite_url = "sqlite:///./finance_chat.db"
        engine = create_engine(sqlite_url, connect_args={"check_same_thread": False})
        ACTIVE_DB_TYPE = "sqlite"
    else:
        raise e

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
