import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const cardStyle = {
  maxWidth: '420px', margin: '60px auto', padding: '40px',
  background: 'var(--bg2)', borderRadius: 'var(--radius)',
  border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)'
}
const inputStyle = {
  width: '100%', padding: '12px 14px', borderRadius: '8px',
  border: '1px solid var(--border)', fontSize: '14px',
  outline: 'none', background: 'var(--bg)', color: 'var(--text)'
}
const btnStyle = {
  width: '100%', padding: '13px', background: 'var(--primary)',
  color: 'white', border: 'none', borderRadius: '8px',
  fontSize: '15px', fontWeight: 700, marginTop: '8px'
}

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async () => {
    setLoading(true); setError('')
    try {
      const user = await login(form.email, form.password)
      navigate(user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    }
    setLoading(false)
  }

  return (
    <div style={cardStyle}>
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>Welcome back 👋</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '28px' }}>Login to SmartBus Connect</p>
      {error && <div style={{ background: '#fff3f3', color: 'var(--red)', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '16px' }}>{error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <input style={inputStyle} placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} type="email" />
        <input style={inputStyle} placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} type="password" />
        <button style={btnStyle} onClick={handleSubmit} disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
      </div>
      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
        No account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Register</Link>
      </p>
      <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg3)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
        <strong>Demo Admin:</strong> admin@smartbus.com / admin123<br />
        <strong>Demo User:</strong> Register a new account
      </div>
    </div>
  )
}

export function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async () => {
    setLoading(true); setError('')
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    }
    setLoading(false)
  }

  return (
    <div style={cardStyle}>
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>Create Account 🚌</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '28px' }}>Join SmartBus Connect</p>
      {error && <div style={{ background: '#fff3f3', color: 'var(--red)', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '16px' }}>{error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <input style={inputStyle} placeholder="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input style={inputStyle} placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} type="email" />
        <input style={inputStyle} placeholder="Phone Number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        <input style={inputStyle} placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} type="password" />
        <button style={btnStyle} onClick={handleSubmit} disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
      </div>
      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
        Have account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login</Link>
      </p>
    </div>
  )
}

export default Login