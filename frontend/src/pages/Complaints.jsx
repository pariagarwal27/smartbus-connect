import { useState } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { MessageSquare, CheckCircle } from 'lucide-react'

const categories = ['Delay', 'Cleanliness', 'Driver Behavior', 'Overcrowding', 'Safety', 'Fare Issue', 'Other']
const categoryColors = {
  'Delay': '#1a73e8', 'Cleanliness': '#00c853', 'Driver Behavior': '#ff6b35',
  'Overcrowding': '#ffab00', 'Safety': '#f44336', 'Fare Issue': '#9c27b0', 'Other': '#607d8b'
}

export default function Complaints() {
  const [form, setForm] = useState({ text: '', bus: '', route: '' })
  const [submitted, setSubmitted] = useState(false)
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(false)
  const { API } = useAuth()

  // Preview category as user types
  const previewCategory = (text) => {
    const t = text.toLowerCase()
    if (t.includes('late') || t.includes('delay') || t.includes('wait')) return 'Delay'
    if (t.includes('dirty') || t.includes('clean') || t.includes('smell')) return 'Cleanliness'
    if (t.includes('rude') || t.includes('driver') || t.includes('behav')) return 'Driver Behavior'
    if (t.includes('crowd') || t.includes('full') || t.includes('pack')) return 'Overcrowding'
    if (t.includes('safe') || t.includes('accident') || t.includes('fast')) return 'Safety'
    if (t.includes('fare') || t.includes('price') || t.includes('money')) return 'Fare Issue'
    return text.length > 10 ? 'Other' : ''
  }

  const inputStyle = { width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', background: 'var(--bg)', color: 'var(--text)', outline: 'none' }
  const labelStyle = { fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px', fontWeight: 600 }

  const handleSubmit = async () => {
    if (!form.text.trim()) return alert('Please describe your complaint')
    setLoading(true)
    try {
      await axios.post(`${API}/complaints`, form)
      setSubmitted(true)
    } catch (err) {
      alert('Failed to submit complaint')
    }
    setLoading(false)
  }

  if (submitted) return (
    <div style={{ maxWidth: '480px', margin: '80px auto', textAlign: 'center', padding: '40px', background: 'var(--bg2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)' }}>
      <CheckCircle size={56} color="var(--green)" style={{ marginBottom: '16px' }} />
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Complaint Submitted!</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Your complaint has been categorized as <strong style={{ color: categoryColors[category] || 'var(--primary)' }}>{category || 'Other'}</strong> and forwarded to the transport authority.</p>
      <button onClick={() => { setSubmitted(false); setForm({ text: '', bus: '', route: '' }); setCategory('') }}
        style={{ padding: '12px 28px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600 }}>
        Submit Another
      </button>
    </div>
  )

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>Submit a Complaint 📝</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Your complaint will be auto-categorized and sent to authorities</p>

      <div style={{ background: 'var(--bg2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '28px', boxShadow: 'var(--shadow)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={labelStyle}>Describe Your Complaint *</label>
            <textarea
              style={{ ...inputStyle, minHeight: '120px', resize: 'vertical', lineHeight: '1.6' }}
              placeholder="e.g. Bus 7 was 30 minutes late today morning, driver was rude..."
              value={form.text}
              onChange={e => { setForm({ ...form, text: e.target.value }); setCategory(previewCategory(e.target.value)) }}
            />
            {category && (
              <div style={{ marginTop: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Auto-detected category:</span>
                <span style={{ fontWeight: 700, color: categoryColors[category], background: categoryColors[category] + '15', padding: '2px 10px', borderRadius: '10px' }}>
                  {category}
                </span>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Bus Number (optional)</label>
              <input style={inputStyle} placeholder="e.g. RJ-14-1001" value={form.bus} onChange={e => setForm({ ...form, bus: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Route (optional)</label>
              <input style={inputStyle} placeholder="e.g. Route 7" value={form.route} onChange={e => setForm({ ...form, route: e.target.value })} />
            </div>
          </div>

          {/* Category examples */}
          <div style={{ background: 'var(--bg3)', borderRadius: '8px', padding: '14px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: 600 }}>COMPLAINT CATEGORIES</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {categories.map(c => (
                <span key={c} style={{ fontSize: '12px', padding: '3px 10px', borderRadius: '12px', background: categoryColors[c] + '15', color: categoryColors[c], fontWeight: 600 }}>
                  {c}
                </span>
              ))}
            </div>
          </div>

          <button onClick={handleSubmit} disabled={loading} style={{ padding: '14px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '15px' }}>
            {loading ? 'Submitting...' : '📤 Submit Complaint'}
          </button>
        </div>
      </div>
    </div>
  )
}