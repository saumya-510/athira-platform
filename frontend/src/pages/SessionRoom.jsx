import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import axios from 'axios'
import KnowledgeGraph from '../components/KnowledgeGraph'

const API = 'http://localhost:8000'
const WS_API = 'ws://localhost:8000'

export default function SessionRoom() {
  const { sessionId } = useParams()
  const nav = useNavigate()
  const token = localStorage.getItem('token')
  const username = localStorage.getItem('name') || 'User'
  const headers = { Authorization: `Bearer ${token}` }

  const wsRef = useRef(null)
  const [code, setCode] = useState('# Write Python code here\nprint("Hello, Athira!")')
  const [output, setOutput] = useState('')
  const [chat, setChat] = useState([])
  const [msg, setMsg] = useState('')
  const [transcript, setTranscript] = useState('')
  const [graphData, setGraphData] = useState(null)
  const [tab, setTab] = useState('editor') // 'editor' | 'graph'
  const [analyzing, setAnalyzing] = useState(false)
  const chatRef = useRef(null)

  useEffect(() => {
    // Connect WebSocket
    const ws = new WebSocket(`${WS_API}/ws/${sessionId}/${encodeURIComponent(username)}`)
    wsRef.current = ws

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data)
      handleMessage(data)
    }

    ws.onclose = () => console.log('WS closed')

    return () => ws.close()
  }, [sessionId])

  const handleMessage = (data) => {
    switch (data.type) {
      case 'code_update':
        setCode(data.code)
        break
      case 'chat':
        setChat(prev => [...prev, { sender: data.sender, text: data.text }])
        // Append to transcript for AI analysis
        setTranscript(prev => prev + `\n${data.sender}: ${data.text}`)
        break
      case 'output':
        setOutput(data.output)
        break
      case 'user_joined':
        setChat(prev => [...prev, { sender: 'system', text: `${data.username} joined` }])
        break
      case 'user_left':
        setChat(prev => [...prev, { sender: 'system', text: `${data.username} left` }])
        break
    }
  }

  const sendWS = (payload) => {
    if (wsRef.current?.readyState === 1) {
      wsRef.current.send(JSON.stringify(payload))
    }
  }

  const handleCodeChange = (value) => {
    setCode(value)
    sendWS({ type: 'code_update', code: value })
  }

  const runCode = async () => {
    // Send code to backend for execution
    try {
      const res = await axios.post(`${API}/sessions/run-code`, { code }, { headers })
      const result = res.data.output
      setOutput(result)
      sendWS({ type: 'output', output: result })
    } catch {
      const fallback = 'Code execution requires backend setup. Output shown locally.'
      setOutput(fallback)
    }
  }

  const sendChat = () => {
    if (!msg.trim()) return
    const payload = { type: 'chat', text: msg }
    sendWS(payload)
    setMsg('')
  }

  const analyzeWithAI = async () => {
    if (!transcript.trim()) {
      alert('Start chatting first to build a transcript!')
      return
    }
    setAnalyzing(true)
    try {
      const res = await axios.post(`${API}/sessions/analyze/${sessionId}`,
        { transcript },
        { headers }
      )
      setGraphData(res.data)
      setTab('graph')
    } catch (err) {
      alert('AI analysis failed. Make sure GEMINI_API_KEY is set in backend.')
    }
    setAnalyzing(false)
  }

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [chat])

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0f172a', color: '#fff', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', background: '#1e293b', borderBottom: '1px solid #334155' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <h2 style={{ fontSize: 18 }}>Session: {sessionId}</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <TabBtn active={tab === 'editor'} onClick={() => setTab('editor')}>Logic Mirror</TabBtn>
            <TabBtn active={tab === 'graph'} onClick={() => setTab('graph')}>Cognitive Anchor</TabBtn>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={analyzeWithAI} disabled={analyzing}
            style={{ background: '#7c3aed', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' }}>
            {analyzing ? 'Analyzing...' : 'Build Knowledge Graph'}
          </button>
          <button onClick={() => nav('/dashboard')} style={{ background: '#374151', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' }}>
            Leave
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left: Editor or Graph */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {tab === 'editor' ? (
            <>
              <Editor
                height="65%"
                language="python"
                value={code}
                onChange={handleCodeChange}
                theme="vs-dark"
                options={{ fontSize: 14, minimap: { enabled: false } }}
              />
              <div style={{ background: '#0f172a', padding: 12, borderTop: '1px solid #334155' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#94a3b8', fontSize: 14 }}>Output</span>
                  <button onClick={runCode} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '4px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>
                    ▶ Run
                  </button>
                </div>
                <pre style={{ background: '#1e293b', padding: 12, borderRadius: 8, minHeight: 80, fontSize: 13, color: '#86efac', overflowY: 'auto', maxHeight: '30vh' }}>
                  {output || '// Output will appear here'}
                </pre>
              </div>
            </>
          ) : (
            <KnowledgeGraph data={graphData} />
          )}
        </div>

        {/* Right: Chat */}
        <div style={{ width: 300, background: '#1e293b', display: 'flex', flexDirection: 'column', borderLeft: '1px solid #334155' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #334155', fontSize: 14, fontWeight: 600 }}>
            Live Chat
          </div>
          <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {chat.length === 0 && <p style={{ color: '#475569', fontSize: 13 }}>No messages yet...</p>}
            {chat.map((m, i) => (
              <div key={i} style={{ fontSize: 13 }}>
                <span style={{ color: m.sender === 'system' ? '#94a3b8' : '#818cf8', fontWeight: 600 }}>
                  {m.sender}:{' '}
                </span>
                <span style={{ color: '#e2e8f0' }}>{m.text}</span>
              </div>
            ))}
          </div>
          <div style={{ padding: 12, borderTop: '1px solid #334155', display: 'flex', gap: 8 }}>
            <input
              value={msg}
              onChange={e => setMsg(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendChat()}
              placeholder="Type a message..."
              style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff', fontSize: 13 }}
            />
            <button onClick={sendChat} style={{ background: '#6366f1', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 8, cursor: 'pointer' }}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function TabBtn({ children, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: active ? '#6366f1' : '#374151',
      color: '#fff', border: 'none', padding: '6px 14px',
      borderRadius: 6, cursor: 'pointer', fontSize: 13
    }}>
      {children}
    </button>
  )
}