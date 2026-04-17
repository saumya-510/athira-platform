import { useEffect, useRef } from 'react'

export default function KnowledgeGraph({ data }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!data || !data.nodes) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const W = canvas.width = canvas.offsetWidth
    const H = canvas.height = canvas.offsetHeight

    // Assign positions to nodes (simple circular layout)
    const nodes = data.nodes.map((n, i) => {
      const angle = (2 * Math.PI * i) / data.nodes.length
      return {
        ...n,
        x: W / 2 + Math.cos(angle) * (W * 0.3),
        y: H / 2 + Math.sin(angle) * (H * 0.3)
      }
    })

    const nodeMap = {}
    nodes.forEach(n => nodeMap[n.id] = n)

    // Draw
    ctx.clearRect(0, 0, W, H)

    // Draw edges
    ctx.strokeStyle = '#6366f1'
    ctx.lineWidth = 1.5
    ctx.font = '11px sans-serif'
    ctx.fillStyle = '#94a3b8';
    (data.edges || []).forEach(e => {
      const from = nodeMap[e.from]
      const to = nodeMap[e.to]
      if (!from || !to) return
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
      // Edge label
      const mx = (from.x + to.x) / 2
      const my = (from.y + to.y) / 2
      ctx.fillText(e.label, mx, my)
    })

    // Draw nodes
    nodes.forEach(n => {
      ctx.beginPath()
      ctx.arc(n.x, n.y, 36, 0, Math.PI * 2)
      ctx.fillStyle = '#312e81'
      ctx.fill()
      ctx.strokeStyle = '#818cf8'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.fillStyle = '#e0e7ff'
      ctx.font = '12px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      // Word wrap for long labels
      const words = n.label.split(' ')
      const lines = []
      let line = ''
      words.forEach(w => {
        if ((line + w).length > 10) { lines.push(line.trim()); line = w + ' ' }
        else line += w + ' '
      })
      if (line.trim()) lines.push(line.trim())
      lines.forEach((l, i) => ctx.fillText(l, n.x, n.y - ((lines.length - 1) * 7) + i * 14))
    })
  }, [data])

  if (!data) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: '#475569' }}>
        <div style={{ fontSize: 40 }}>🧠</div>
        <p style={{ fontSize: 15 }}>Chat in the session, then click "Build Knowledge Graph"</p>
        <p style={{ fontSize: 13 }}>Claude will extract key concepts from your conversation</p>
      </div>
    )
  }

  return (
    <div style={{ flex: 1, position: 'relative' }}>
      <p style={{ position: 'absolute', top: 12, left: 16, color: '#94a3b8', fontSize: 13 }}>
        Cognitive Anchor — {data.nodes?.length || 0} concepts extracted
      </p>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
    </div>
  )
}