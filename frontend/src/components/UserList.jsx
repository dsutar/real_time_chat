import React from 'react'

export default function UserList({ users, onSelect, activeId }) {
  return (
    <div>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>Online users</div>
      <div style={{ display:'flex', flexDirection:'column', gap: 6 }}>
        {users.length === 0 && <div style={{ color:'#666', fontSize: 13 }}>No one else is here yet.</div>}
        {users.map(u => (
          <button
            key={u.id}
            onClick={() => onSelect(u)}
            style={{
              textAlign: 'left',
              padding: '8px 10px',
              border: '1px solid #ddd',
              borderRadius: 8,
              background: activeId === u.id ? '#eef6ff' : 'white',
              cursor: 'pointer'
            }}
          >
            <div style={{ fontWeight: 600 }}>{u.name}</div>
            <div style={{ fontSize: 12, color: '#008000' }}>{u.online ? 'online' : 'offline'}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
