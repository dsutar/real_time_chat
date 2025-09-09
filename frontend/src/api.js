export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

export async function fetchOnlineUsers() {
  const res = await fetch(`${BACKEND_URL}/users/online`)
  return res.json()
}
