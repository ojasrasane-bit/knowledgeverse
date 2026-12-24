import os
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

# Override with DATABASE_URL if your PostgreSQL needs a user or password.
engine = create_engine(os.getenv("DATABASE_URL", "postgresql+psycopg://localhost/knowledgeverse"))

class Base(DeclarativeBase):
    pass

def get_db():
    with Session(engine) as session:
        yield session
