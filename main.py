import os
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from .database import Base, engine, get_db
from .models import Book, Bookshelf
from .uploads import router as uploads

Base.metadata.create_all(engine)
app = FastAPI(title="Knowledgeverse API")
app.include_router(uploads)

@app.middleware("http")
async def read_only(request: Request, call_next):
    # On the public site, visitors may only submit for review; admin routes need the key.
    open_path = request.url.path == "/api/submissions" or request.url.path.startswith("/api/admin/")
    if os.getenv("READ_ONLY") and request.method not in ("GET", "HEAD", "OPTIONS") and not open_path:
        return JSONResponse({"detail": "Read-only"}, status_code=403)
    return await call_next(request)

class BookIn(BaseModel):
    title: str = Field(min_length=1)
    author: str = Field(min_length=1)
    description: str = ""
    file: str | None = None

class BookOut(BookIn):
    model_config = ConfigDict(from_attributes=True)
    id: int

class ShelfOut(BaseModel):
    id: str
    domain: str
    category: str
    books: list[BookOut]

def to_shelf(s: Bookshelf) -> ShelfOut:
    c = s.category
    return ShelfOut(id=s.id, domain=c.domain, category=c.name, books=[BookOut.model_validate(b) for b in c.books])

def find_shelf(shelf_id: str, db: Session) -> Bookshelf:
    shelf = db.get(Bookshelf, shelf_id)
    if not shelf:
        raise HTTPException(404, "Shelf not found")
    return shelf

@app.get("/api/shelves", response_model=list[ShelfOut])
def shelves(db: Session = Depends(get_db)):
    return [to_shelf(s) for s in db.scalars(select(Bookshelf))]

@app.get("/api/books/{book_id}", response_model=BookOut)
def book(book_id: int, db: Session = Depends(get_db)):
    found = db.get(Book, book_id)
    if not found:
        raise HTTPException(404, "Book not found")
    return found

# No authentication yet: keep this server on your own machine.
@app.post("/api/shelves/{shelf_id}/books", response_model=BookOut, status_code=201)
def add_book(shelf_id: str, data: BookIn, db: Session = Depends(get_db)):
    new = Book(category_id=find_shelf(shelf_id, db).category_id, **data.model_dump())
    db.add(new)
    db.commit()
    return new

@app.delete("/api/books/{book_id}", status_code=204)
def delete_book(book_id: int, db: Session = Depends(get_db)):
    found = db.get(Book, book_id)
    if not found:
        raise HTTPException(404, "Book not found")
    db.delete(found)
    db.commit()
