import json, uuid
from typing import Dict, List
from fastapi import WebSocket
from sqlalchemy import select, insert, update
from sqlalchemy.ext.asyncio import AsyncSession
from .models import User

class ConnectionManager:
    '''Manages WebSocket connections and user presence.'''
    def __init__(self):
        self.active: Dict[uuid.UUID, WebSocket] = {}

    async def connect(self, user_id: uuid.UUID, websocket: WebSocket):
        await websocket.accept()
        self.active[user_id] = websocket

    def disconnect(self, user_id: uuid.UUID):
        self.active.pop(user_id, None)

    async def send_json(self, websocket: WebSocket, payload: dict):
        await websocket.send_text(json.dumps(payload))

    async def send_to_user(self, user_id: uuid.UUID, payload: dict):
        ws = self.active.get(user_id)
        if ws:
            await self.send_json(ws, payload)

    async def broadcast(self, payload: dict):
        msg = json.dumps(payload)
        for ws in list(self.active.values()):
            try:
                await ws.send_text(msg)
            except Exception:
                pass

    async def list_online_users(self, session: AsyncSession) -> List[dict]:
        result = await session.execute(select(User).where(User.online == True).order_by(User.name))
        users = result.scalars().all()
        return [{"id": str(u.id), "name": u.name, "online": u.online} for u in users]

    async def upsert_user_online(self, session: AsyncSession, user_id: uuid.UUID, name: str):
        res = await session.execute(
            update(User).where(User.id == user_id).values(name=name, online=True).returning(User.id)
        )
        if res.scalar_one_or_none() is None:
            await session.execute(insert(User).values(id=user_id, name=name, online=True))
        await session.commit()

    async def mark_offline(self, session: AsyncSession, user_id: uuid.UUID):
        await session.execute(update(User).where(User.id == user_id).values(online=False))
        await session.commit()

manager = ConnectionManager()
