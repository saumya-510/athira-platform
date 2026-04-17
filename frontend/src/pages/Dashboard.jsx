import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8000'

export default function Dashboard() {
  const role = localStorage.getItem('role')
  const name = localStorage.getItem('name')
  const token = localStorage.getItem('token')
  const nav = useNavigate()

  const [sessions, setSessions] = useState([])
  const [subject, setSubject] = useState('')
  const [joinId, setJoinId] = useState('')

  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    axios.get(`${API}/sessions/list`, { headers }).then(r => setSessions(r.data))
  }, [])

  const createSession = async () => {
    if (!subject) return
    const res = await axios.post(`${API}/sessions/create`, { subject }, { headers })
    nav(`/session/${res.data.session_id}`)
  }

  const joinSession = async (id) => {
    await axios.post(`${API}/sessions/join/${id}`, {}, { headers })
    nav(`/session/${id}`)
  }

  const logout = () => {
    localStorage.clear()
    nav('/login')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: '#fff', padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 24 }}>Welcome, {name} ({role})</h1>
        <button onClick={logout} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' }}>Logout</button>
      </div>

      {role === 'tutor' ? (
        <div style={{ background: '#1e293b', padding: 24, borderRadius: 12, marginBottom: 24 }}>
          <h2 style={{ marginBottom: 16 }}>Create a new session</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <input placeholder="Subject (e.g. Python, Calculus)" value={subject}
              onChange={e => setSubject(e.target.value)}
              style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff' }} />
            <button onClick={createSession} style={{ background: '#6366f1', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer' }}>
              Create & Start
            </button>
          </div>
        </div>
      ) : (
        <div style={{ background: '#1e293b', padding: 24, borderRadius: 12, marginBottom: 24 }}>
          <h2 style={{ marginBottom: 16 }}>Join a session by ID</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <input placeholder="Session ID" value={joinId}
              onChange={e => setJoinId(e.target.value)}
              style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff' }} />
            <button onClick={() => joinSession(joinId)} style={{ background: '#6366f1', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer' }}>
              Join
            </button>
          </div>
        </div>
      )}

      <div>
        <h2 style={{ marginBottom: 16 }}>Available sessions</h2>
        {sessions.length === 0 && <p style={{ color: '#94a3b8' }}>No sessions yet.</p>}
        {sessions.map(s => (
          <div key={s.id} style={{ background: '#1e293b', padding: 20, borderRadius: 12, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>{s.subject}</p>
              <p style={{ color: '#94a3b8', fontSize: 14 }}>Tutor: {s.tutor} · ID: {s.id} · Status: {s.status}</p>
            </div>
            {role === 'student' && s.status === 'pending' && (
              <button onClick={() => joinSession(s.id)} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' }}>
                Join
              </button>
            )}
            {(role === 'tutor' && s.tutor === localStorage.getItem('username')) && (
              <button onClick={() => nav(`/session/${s.id}`)} style={{ background: '#6366f1', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' }}>
                Enter
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}