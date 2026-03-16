# LegalMind Monorepo

LegalMind is a frontend-first enterprise legal AI assistant prototype with a modular FastAPI backend.

## Workspace Layout

- `client/`: React frontend (Auth0 login, protected routes, upload/chat/citations UI)
- `server/`: FastAPI backend (Auth0 JWT validation, RBAC, upload/indexing, SSE chat, audit logging)

## Quick Start

1. Install frontend deps:

```bash
pnpm install
```

2. Configure frontend:

```bash
cp client/.env.example client/.env
```

3. Configure and run backend:

```bash
cd server
cp .env.example .env
docker compose up -d
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn src.main:app --reload
```

4. Start frontend (new terminal):

```bash
pnpm dev
```

## Scripts

- `pnpm dev`: run client dev server
- `pnpm build`: build client
- `pnpm test`: run client tests
- `pnpm lint`: lint client
