import os, secrets
from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, Response, UploadFile
from sqlalchemy import LargeBinary, func, select
from sqlalchemy.orm import Mapped, Session, mapped_column
from .database import Base, get_db
from .models import Book, Bookshelf

MAX_BYTES, MAX_PENDING = 5 * 1024 * 1024, 20
TYPES = {"pdf": "application/pdf", "txt": "text/plain; charset=utf-8"}

class Upload(Base):
    __tablename__ = "uploads"
    id: Mapped[int] = mapped_column(primary_key=True)
    shelf_id: Mapped[str]
    title: Mapped[str]
    author: Mapped[str]
    description: Mapped[str]
    kind: Mapped[str]
    data: Mapped[bytes] = mapped_column(LargeBinary, deferred=True)
    approved: Mapped[bool] = mapped_column(default=False)

router = APIRouter(prefix="/api")

def admin(x_admin_key: str = Header("")):
    key = os.getenv("ADMIN_KEY", "")
    if not key or not secrets.compare_digest(x_admin_key.encode(), key.encode()):
        raise HTTPException(403, "Wrong admin key")

def pending(upload_id: int, db: Session) -> Upload:
    found = db.get(Upload, upload_id)
    if not found or found.approved:
        raise HTTPException(404, "No such submission")
    return found

def send(u: Upload) -> Response:
    return Response(u.data, media_type=TYPES[u.kind], headers={"X-Content-Type-Options": "nosniff"})

@router.post("/submissions", status_code=201)
def submit(shelf_id: str = Form(), title: str = Form(min_length=1, max_length=200),
           author: str = Form(min_length=1, max_length=200), description: str = Form("", max_length=1000),
           file: UploadFile = File(), db: Session = Depends(get_db)):
    if not db.get(Bookshelf, shelf_id):
        raise HTTPException(404, "Shelf not found")
    if db.scalar(select(func.count(Upload.id)).where(Upload.approved.is_(False))) >= MAX_PENDING:
        raise HTTPException(429, "The review queue is full. Try again later.")
    data = file.file.read(MAX_BYTES + 1)
    kind = (file.filename or "").rsplit(".", 1)[-1].lower()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "File is over 5 MB")
    try:
        valid = data.startswith(b"%PDF-") if kind == "pdf" else kind == "txt" and bool(data.decode("utf-8"))
    except UnicodeDecodeError:
        valid = False
    if not valid:
        raise HTTPException(415, "Upload a PDF or a UTF-8 text file")
    db.add(Upload(shelf_id=shelf_id, title=title, author=author, description=description, kind=kind, data=data))
    db.commit()
    return {"status": "waiting for review"}

@router.get("/admin/submissions", dependencies=[Depends(admin)])
def queue(db: Session = Depends(get_db)):
    rows = db.scalars(select(Upload).where(Upload.approved.is_(False)).order_by(Upload.id))
    return [{"id": u.id, "shelf_id": u.shelf_id, "title": u.title, "author": u.author, "kind": u.kind} for u in rows]

@router.get("/admin/submissions/{upload_id}/file", dependencies=[Depends(admin)])
def preview(upload_id: int, db: Session = Depends(get_db)):
    return send(pending(upload_id, db))

@router.post("/admin/submissions/{upload_id}/approve", dependencies=[Depends(admin)])
def approve(upload_id: int, db: Session = Depends(get_db)):
    u = pending(upload_id, db)
    db.add(Book(category_id=db.get(Bookshelf, u.shelf_id).category_id, title=u.title, author=u.author,
                description=u.description, file=f"upload-{u.id}.{u.kind}"))
    u.approved = True
    db.commit()
    return {"status": "published"}

@router.delete("/admin/submissions/{upload_id}", dependencies=[Depends(admin)])
def reject(upload_id: int, db: Session = Depends(get_db)):
    db.delete(pending(upload_id, db))
    db.commit()
    return {"status": "rejected"}

@router.get("/files/upload-{upload_id}.{kind}")
def public_file(upload_id: int, kind: str, db: Session = Depends(get_db)):
    # Served only while a book points at it, so deleting the book also hides the file.
    u = db.get(Upload, upload_id)
    if not u or not db.scalar(select(Book.id).where(Book.file == f"upload-{upload_id}.{kind}")):
        raise HTTPException(404, "File not found")
    return send(u)
