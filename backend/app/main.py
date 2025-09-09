import json, time, uuid
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from .db import SessionLocal, lifespan
from .presence import manager

app = FastAPI(lifespan=lifespan, title="Chat Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def get_session() -> AsyncSession:
    async with SessionLocal() as session:
        yield session

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/users/online")
async def list_online_users(session: AsyncSession = Depends(get_session)):
    return await manager.list_online_users(session)

@app.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: str,
    name: str,
    session: AsyncSession = Depends(get_session),
):
    try:
        uid = uuid.UUID(user_id)
    except ValueError:
        await websocket.close(code=4000)
        return

    await manager.connect(uid, websocket)
    await manager.upsert_user_online(session, uid, name)
    users = await manager.list_online_users(session)
    await manager.broadcast({"type": "presence", "users": users})

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except Exception:
                await manager.send_json(websocket, {"type": "error", "message": "invalid json"})
                continue

            if data.get("type") == "message":
                to = data.get("to")
                text = (data.get("text") or "").strip()
                if not to or not text:
                    await manager.send_json(websocket, {"type": "error", "message": "missing to/text"})
                    continue
                try:
                    to_uuid = uuid.UUID(to)
                except ValueError:
                    await manager.send_json(websocket, {"type": "error", "message": "invalid to"})
                    continue
                payload = {"type": "message", "from": str(uid), "text": text, "ts": int(time.time())}
                await manager.send_to_user(to_uuid, payload)
            elif data.get("type") == "typing":
                to = data.get("to")
                try:
                    to_uuid = uuid.UUID(to)
                    await manager.send_to_user(to_uuid, {"type": "typing", "from": str(uid), "isTyping": bool(data.get("isTyping"))})
                except Exception:
                    pass
            else:
                pass
    except WebSocketDisconnect:
        await manager.mark_offline(session, uid)
        manager.disconnect(uid)
        users = await manager.list_online_users(session)
        await manager.broadcast({"type": "presence", "users": users})
