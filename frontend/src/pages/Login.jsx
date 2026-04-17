import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8000'

export default function Login() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', password: '', name: '', role: 'student' })
  const [error, setError] = useState('')
  const nav = useNavigate()

  const handle = async (e) => {
    e.preventDefault()
    setError('')
    try {
      let res
      if (mode === 'login') {
        const params = new URLSearchParams()
        params.append('username', form.username)
        params.append('password', form.password)
        res = await axios.post(`${API}/auth/login`, params)
      } else {
        res = await axios.post(`${API}/auth/register`, form)
      }
      localStorage.setItem('token', res.data.access_token)
      localStorage.setItem('role', res.data.role)
      localStorage.setItem('name', res.data.name)
      nav('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong')
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' }}>
      <div style={{ background: '#1e293b', padding: 40, borderRadius: 16, width: 360, color: '#fff' }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>Athira {mode === 'login' ? 'Login' : 'Register'}</h2>

        <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input placeholder="Username" value={form.username}
            onChange={e => setForm({...form, username: e.target.value})}
            style={inputStyle} required />
          <input placeholder="Password" type="password" value={form.password}
            onChange={e => setForm({...form, password: e.target.value})}
            style={inputStyle} required />

          {mode === 'register' && <>
            <input placeholder="Full name" value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              style={inputStyle} required />
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} style={inputStyle}>
              <option value="student">Student</option>
              <option value="tutor">Tutor</option>
            </select>
          </>}

          {error && <p style={{ color: '#f87171', fontSize: 14 }}>{error}</p>}

          <button type="submit" style={btnStyle}>
            {mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

        <p style={{ marginTop: 16, color: '#94a3b8', fontSize: 14, textAlign: 'center' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <span onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            style={{ color: '#818cf8', cursor: 'pointer' }}>
            {mode === 'login' ? 'Register' : 'Login'}
          </span>
        </p>
      </div>
    </div>
  )
}

const inputStyle = { padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff', fontSize: 15 }
const btnStyle = { padding: '12px', borderRadius: 8, background: '#6366f1', color: '#fff', border: 'none', fontSize: 15, cursor: 'pointer', fontWeight: 600 }