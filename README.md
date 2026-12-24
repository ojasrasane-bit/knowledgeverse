# Knowledgeverse

## Run
Node 18+ required.
    npm install
    npm run dev      # open http://localhost:5173
    npm run build    # type-check and production build

## Phase 1 layout
    src/world   room, shelves, furniture; layout.ts drives both rendering and collision
    src/game    player movement, keyboard, collision
    src/ui      loading, main and pause menus

## Planned structure
    frontend/src/interaction   Phase 2: proximity, "Press E", bookshelf panel
    frontend/src/api           Phase 3: typed REST client
    frontend/src/search|reader Phase 4: search, waypoint, PDF viewer, bookmarks
    backend/app/{routers,models,schemas,services,storage}   FastAPI

## Data flow (Phase 3 on)
UI -> REST -> FastAPI -> PostgreSQL (metadata) and local disk or S3 (files).
Core tables: domains -> categories -> books; bookshelves(id, category_id, building, room).
Shelf IDs such as `shelf-west-1` link a database row to its 3D position in layout.ts.
Endpoints: GET /shelves, /shelves/{id}/books, /books/{id}, /books/search?q=
