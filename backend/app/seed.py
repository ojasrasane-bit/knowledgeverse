import json
from pathlib import Path
from sqlalchemy import select
from sqlalchemy.orm import Session
from .database import Base, engine
from .models import Book, Bookshelf, Category

Base.metadata.create_all(engine)
with Session(engine) as db:
    if db.scalar(select(Bookshelf)):
        print("Database already seeded; nothing changed.")
    else:
        for shelf_id, s in json.loads((Path(__file__).parent / "seed.json").read_text()).items():
            category = Category(domain=s["domain"], name=s["category"], books=[Book(**b) for b in s["books"]])
            db.add(Bookshelf(id=shelf_id, category=category))
        db.commit()
        print("Seeded the library.")
