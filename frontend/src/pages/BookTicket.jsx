import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { Ticket, Bus, MapPin, CheckCircle } from 'lucide-react'

const API = 'http://localhost:5000/api'

export default function BookTicket() {
  const [routes, setRoutes] = useState([])
  const [buses, setBuses] = useState([])
  const [form, setForm] = useState({ routeId: '', busId: '', fromStop: '', toStop: '' })
  const [selectedRoute, setSelectedRoute] = useState(null)
  const [loading, setLoading] = useState(false)
  const [ticket, setTicket] = useState(null)
  const { API: authAPI } = useAuth()

  useEffect(() => { axios.get(`${API}/routes`).then(r => setRoutes(r.data)) }, [])

  const handleRouteChange = async (routeId) => {
    setForm({ ...form, routeId, busId: '', fromStop: '', toStop: '' })
    const route = routes.find(r => r._id === routeId)
    setSelectedRoute(route)
    if (routeId) {
      const res = await axios.get(`${API}/buses/route/${routeId}`)
      setBuses(res.data)
    }
  }

  const handleBook = async () => {
    if (!form.routeId || !form.busId || !form.fromStop || !form.toStop) return alert('Please fill all fields')
    setLoading(true)
    try {
      const fare = selectedRoute?.fare || 20
      const res = await axios.post(`${authAPI}/tickets/book`, { ...form, fare })
      setTicket(res.data)
    } catch (err) {
      alert(err.response?.data?.error || 'Booking failed')
    }
    setLoading(false)
  }

  if (ticket) return (
    <div style={{ maxWidth: '480px', margin: '60px auto', padding: '40px', background: 'var(--bg2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)', textAlign: 'center' }}>
      <CheckCircle size={56} color="var(--green)" style={{ marginBottom: '16px' }} />
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Ticket Confirmed! 🎉</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Your ticket has been booked successfully</p>
      <div style={{ background: 'var(--bg)', borderRadius: '10px', padding: '20px', marginBottom: '24px', textAlign: 'left' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px' }}>
          <div><div style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '2px' }}>Bus</div><strong>{ticket.bus?.busNumber}</strong></div>
          <div><div style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '2px' }}>Fare</div><strong>₹{ticket.fare}</strong></div>
          <div><div style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '2px' }}>From</div><strong>{ticket.fromStop}</strong></div>
          <div><div style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '2px' }}>To</div><strong>{ticket.toStop}</strong></div>
        </div>
      </div>
      {ticket.qrCode && <img src={ticket.qrCode} alt="QR Code" style={{ width: '160px', height: '160px', borderRadius: '8px', marginBottom: '20px' }} />}
      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>Show this QR code to the conductor</p>
      <button onClick={() => setTicket(null)} style={{ padding: '12px 28px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '14px' }}>
        Book Another
      </button>
    </div>
  )

  const inputStyle = { width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', background: 'var(--bg)', color: 'var(--text)' }
  const labelStyle = { fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px', fontWeight: 600 }

  return (
    <div style={{ maxWidth: '560px', margin: '40px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>Book a Ticket 🎫</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Select your route and bus to book instantly</p>

      <div style={{ background: 'var(--bg2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '28px', boxShadow: 'var(--shadow)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={labelStyle}>Select Route</label>
            <select style={inputStyle} value={form.routeId} onChange={e => handleRouteChange(e.target.value)}>
              <option value="">-- Choose a route --</option>
              {routes.map(r => <option key={r._id} value={r._id}>{r.routeNumber} — {r.name} (₹{r.fare})</option>)}
            </select>
          </div>

          {buses.length > 0 && (
            <div>
              <label style={labelStyle}>Select Bus</label>
              <select style={inputStyle} value={form.busId} onChange={e => setForm({ ...form, busId: e.target.value })}>
                <option value="">-- Choose a bus --</option>
                {buses.map(b => <option key={b._id} value={b._id}>{b.busNumber} — Crowd: {b.crowdLevel} ({b.bookedSeats}/{b.capacity} seats)</option>)}
              </select>
            </div>
          )}

          {selectedRoute?.stops && (
            <>
              <div>
                <label style={labelStyle}>From Stop</label>
                <select style={inputStyle} value={form.fromStop} onChange={e => setForm({ ...form, fromStop: e.target.value })}>
                  <option value="">-- From --</option>
                  {selectedRoute.stops.map(s => <option key={s.order} value={s.name}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>To Stop</label>
                <select style={inputStyle} value={form.toStop} onChange={e => setForm({ ...form, toStop: e.target.value })}>
                  <option value="">-- To --</option>
                  {selectedRoute.stops.map(s => <option key={s.order} value={s.name}>{s.name}</option>)}
                </select>
              </div>
            </>
          )}

          {selectedRoute && (
            <div style={{ background: 'rgba(26,115,232,0.06)', borderRadius: '8px', padding: '14px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Base Fare</span>
                <strong>₹{selectedRoute.fare}</strong>
              </div>
            </div>
          )}

          <button
            onClick={handleBook}
            disabled={loading}
            style={{ padding: '14px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '15px' }}
          >
            {loading ? 'Booking...' : '🎫 Book Ticket'}
          </button>
        </div>
      </div>
    </div>
  )
}