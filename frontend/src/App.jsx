// src/App.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { WS_URL, fetchOnlineUsers } from './api'
import UserList from './components/UserList'
import ChatWindow from './components/ChatWindow'

function randomName() {
  const animals = ['Falcon','Tiger','Panda','Fox','Otter','Hawk','Whale','Wolf','Koala','Kiwi']
  const colors = ['Azure','Crimson','Lime','Indigo','Amber','Teal','Violet','Coral','Ivory','Silver']
  return colors[Math.floor(Math.random()*colors.length)] + ' ' + animals[Math.floor(Math.random()*animals.length)]
}

export default function App() {
  const [me, setMe] = useState(() => {
    const cached = localStorage.getItem('me')
    if (cached) return JSON.parse(cached)
    const obj = { id: uuidv4(), name: randomName() }
    localStorage.setItem('me', JSON.stringify(obj))
    return obj
  })
  const [users, setUsers] = useState([])
  const [peer, setPeer] = useState(null)
  const [messages, setMessages] = useState([]) // {from, text, ts}
  const [connected, setConnected] = useState(false)
  const wsRef = useRef(null)

  // First paint fetch (presence)
  useEffect(() => {
    fetchOnlineUsers().then(setUsers).catch(() => {})
  }, [])

  // WebSocket connect
  useEffect(() => {
    const url = `${WS_URL}/ws?user_id=${me.id}&name=${encodeURIComponent(me.name)}`
    const ws = new WebSocket(url)
    wsRef.current = ws
    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data)
        if (data.type === 'presence') {
          setUsers(data.users)
        } else if (data.type === 'message') {
          setMessages((prev) => [...prev, { from: data.from, text: data.text, ts: data.ts }])
        }
      } catch {}
    }
    return () => ws.close()
  }, [me.id, me.name])

  const onSend = (text) => {
    if (!peer || !wsRef.current) return
    wsRef.current.send(JSON.stringify({ type: 'message', to: peer.id, text }))
    // optimistic echo
    setMessages((prev) => [...prev, { from: me.id, text, ts: Math.floor(Date.now()/1000) }])
  }

  const myThread = useMemo(() => {
    if (!peer) return []
    return messages.filter(m => m.from === me.id || m.from === peer.id)
  }, [messages, me.id, peer])

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', height: '100vh', fontFamily: 'system-ui, sans-serif' }}>
      <aside style={{ borderRight: '1px solid #ddd', padding: 12 }}>
        <div style={{ fontWeight: 700 }}>You</div>
        <div style={{ marginBottom: 16, color: '#333' }}>{me.name}</div>
        <UserList users={users.filter(u => u.id !== me.id)} onSelect={setPeer} activeId={peer?.id} />
        <div style={{ marginTop: 16, fontSize: 12, color: '#666' }}>{connected ? 'Connected' : 'Disconnected'}</div>
      </aside>
      <main>
        {peer
          ? <ChatWindow me={me} peer={peer} messages={myThread} onSend={onSend} />
          : <div style={{ display:'grid', placeItems:'center', height:'100%', color:'#666' }}>Pick someone from the left to start a chat.</div>}
      </main>
    </div>
  )
}
