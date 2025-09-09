import React, { useRef } from 'react'

export default function ChatWindow({ me, peer, messages, onSend }) {
  const inputRef = useRef()

  const send = () => {
    const text = (inputRef.current?.value || '').trim()
    if (!text) return
    onSend(text)
    inputRef.current.value = ''
  }

  const onKey = (e) => {
    if (e.key === 'Enter') send()
  }

  return (
    <div style={{ display:'grid', gridTemplateRows:'auto 1fr auto', height: '100%' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #ddd', fontWeight: 700 }}>
        Chat with {peer.name}
      </div>

      <div style={{ padding: 16, overflow: 'auto', display:'flex', flexDirection:'column', gap: 8 }}>
        {messages.map((m, idx) => {
          const mine = m.from === me.id
          return (
            <div key={idx} style={{ maxWidth: '70%', alignSelf: mine ? 'flex-end' : 'flex-start' }}>
              <div style={{ padding:'8px 10px', borderRadius: 10, background: mine ? '#e8f5e9' : '#f1f5f9', border:'1px solid #e5e7eb'}}>
                {m.text}
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ padding: 12, borderTop:'1px solid #ddd', display:'flex', gap: 8 }}>
        <input ref={inputRef} onKeyDown={onKey} placeholder="Type…" style={{ flex:1, padding:'10px 12px', border:'1px solid #ddd', borderRadius: 8 }}/>
        <button onClick={send} style={{ padding:'10px 14px', border:'1px solid #0ea5e9', background:'#0ea5e9', color:'white', borderRadius:8, cursor:'pointer' }}>Send</button>
      </div>
    </div>
  )
}
