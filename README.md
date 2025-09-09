# Real-Time 1-to-1 Chat (FastAPI + PostgreSQL + React)

Tiny demo of **presence** + **live messaging**. No auth. No history. WebSocket only.

## What it does
- Generates a UUID + friendly name in the browser.
- On connect, backend marks you `online` in Postgres and broadcasts the **online users** list.
- Click a user → single 1:1 chat. Messages are relayed over WS (not stored).
- Disconnect flips you offline and rebroadcasts presence.

## Stack
- **Backend:** FastAPI, SQLAlchemy 2.x, asyncpg, Uvicorn  
- **DB:** PostgreSQL (presence only)  
- **Sockets:** FastAPI WebSocket  
- **Frontend:** React (Vite), plain hooks

## Quick start local backend
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cd backend
uvicorn app.main:app --reload
```

## Quick start local frond end in anotther terminal
```bash
cd frontend
npm ci
npm run dev
```


## Quick start (Docker)
```bash
docker compose down -v   # if you ran it before
docker compose up --build
```
- Frontend: http://localhost:5173  
- Backend docs: http://localhost:8000/docs

## Verify (backend first)
```bash
curl http://localhost:8000/health            # {"status":"ok"}
curl http://localhost:8000/users/online      # []
```
Optional WS check (two terminals):
```bash
# A
wscat -c 'ws://localhost:8000/ws?user_id=11111111-1111-1111-1111-111111111111&name=Indigo%20Fox'
# B
wscat -c 'ws://localhost:8000/ws?user_id=22222222-2222-2222-2222-222222222222&name=Coral%20Panda'
# In A, send:
{"type":"message","to":"22222222-2222-2222-2222-222222222222","text":"hi"}
```

## Try the UI
Open **two** browser tabs at http://localhost:5173 → pick the other user → send a message.

![alt text](image.png)