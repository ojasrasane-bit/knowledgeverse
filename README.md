# Knowledgeverse

A 3D library you can walk through in the browser. Explore the bookshelves, search for a book, follow a marker to its shelf and read it without leaving the app.

**Live site:** https://knowledgeverse-web.onrender.com/

The free backend sleeps when idle, so the first load can take about a minute.

## Features

- First-person library with collision detection, a garden view and synthesised sound
- Bookshelves by subject, loaded from a database
- Search by title, author or subject, with a marker that guides you to the shelf
- Built-in reader for text files and PDFs, with saved places for text books
- Favourites, stored in your browser
- Visitor book submissions, published only after admin approval
- Keyboard and mouse controls on computers, touch controls on phones

## Controls

| Action | Computer | Phone |
|---|---|---|
| Walk | W A S D (Shift to sprint) | Drag on the left half |
| Look | Mouse | Drag on the right half |
| Open a shelf | E | Explore bookshelf button |
| Search | F | Search button |
| Cancel the marker | C | Open the target shelf |
| Mute | M | Not available |
| Pause | Esc | Menu button |

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| 3D | Three.js, React Three Fiber, Drei |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL |
| Hosting | Render (site and API), Neon (database) |

## Run locally

You need Node.js 18+, Python 3.10+ and PostgreSQL.

Create the database once:

```sh
createdb knowledgeverse
```

Start the backend:

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m app.seed
ADMIN_KEY=choose-a-key uvicorn app.main:app --reload
```

In a second terminal, from the project root:

```sh
npm install
sh get-books.sh   # downloads sample books from Project Gutenberg
npm run dev
```

Open `http://localhost:5173`. API documentation is at `http://127.0.0.1:8000/docs`.

## Environment variables

| Name | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection, starting `postgresql+psycopg://`. Defaults to the local `knowledgeverse` database. |
| `ADMIN_KEY` | Password for reviewing submissions. Review is disabled if unset. |
| `READ_ONLY` | Set to `1` on a public server to block direct adding and deleting of books. |

Never commit real values to the repository.

## Adding books

Open `/#add`, fill in the form and upload a PDF or UTF-8 text file up to 5 MB. An admin then opens `/#admin`, enters the key and approves or rejects it.

Only share books you wrote, or that are public domain or openly licensed for sharing.

## Project structure

```
src/
  world/         room, shelves, furniture, scenery
  game/          movement, collision, input
  interaction/   shelf proximity
  ui/            menus, panels, search, reader, uploads
  api/           backend client
  audio/         sound
backend/app/     API, database models, seed data, uploads
```

## Docker

```sh
docker compose up --build
```

Open `http://localhost:8080`. This setup is read-only, so book submissions do not work in it.

## Possible next steps

- Separate subject buildings, stairs and elevators
- More realistic 3D models and textures
- Object storage for uploaded files
