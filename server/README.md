# LegalMind Backend (FastAPI)

LegalMind backend provides Auth0-backed identity, RBAC enforcement, PDF upload + indexing, and SSE chat streaming with citations.

## Purpose

This backend is a single modular FastAPI app designed for clarity and fast iteration.

- Auth0 JWT validation with DB-backed roles
- Admin RBAC endpoints for user role/status management
- Local PDF storage and background indexing
- Qdrant-based retrieval for RAG
- Gemini-powered chat responses streamed over SSE
- Audit logging for key security and workflow events

## Structure

```text
server/
  src/
    main.py
    api/routes/
    core/
    db/models/
    schemas/
    services/
    ai/
    utils/
  docker-compose.yml
  requirements.txt
  .env.example
```

## Auth Flow

1. Frontend obtains Auth0 access token.
2. Backend validates token signature/issuer/audience via Auth0 JWKS.
3. Backend syncs Auth0 identity into `users` table.
4. Role and active status are enforced from PostgreSQL (`admin`, `partner`, `associate`).

`GET /auth/me` returns normalized frontend user payload.

## RBAC Rules

- `admin`: chat, upload, view docs, manage users/roles, view audit logs
- `partner`: chat, upload, view docs
- `associate`: chat, only own documents

Permission checks are centralized in `core/permissions.py` and `core/deps.py`.

## Upload + Indexing Flow

1. `POST /documents/upload` accepts PDF and saves to local storage (`UPLOAD_DIR`).
2. Metadata row is created in `documents`.
3. Background indexing pipeline runs:
   - parse PDF text
   - chunk text
   - embed chunks with Gemini embeddings
   - upsert vectors to Qdrant
   - mark document status (`uploaded -> processing -> indexed -> ready`)
4. Failures move document to `failed` and write audit logs.

## Chat Streaming Flow

`POST /chat/stream` runs:

1. Chat permission check
2. Qdrant retrieval for selected document IDs
3. Prompt assembly with retrieved snippets
4. Gemini generation
5. SSE events emitted:
   - `token`
   - `citation`
   - `done`
   - `error`

## Audit Logging

Audit entries are written for:

- upload started/completed
- indexing completed/failed
- chat submitted/completed
- role changed
- user deactivated/reactivated
- access denied

## Required Environment Variables

See `.env.example`.

Critical values:

- `DATABASE_URL`
- `AUTH0_DOMAIN`
- `AUTH0_AUDIENCE`
- `AUTH0_ISSUER`
- `GEMINI_API_KEY`
- `QDRANT_URL`
- `UPLOAD_DIR`
- `CORS_ORIGINS`

## Run Locally

1. Start infrastructure:

```bash
cd server
docker compose up -d
```

2. Create Python environment and install deps:

```bash
cd server
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

3. Configure environment:

```bash
cp .env.example .env
# fill Auth0 and Gemini values
```

4. Start API:

```bash
uvicorn src.main:app --reload
```

Default API URL: `http://localhost:8000`

## Notes / Limitations (v1)

- Uses local filesystem for uploaded PDFs (no S3).
- Uses startup `create_all` (no Alembic migrations in v1).
- No persisted chat history.
- Associate access is restricted to own uploaded documents.
