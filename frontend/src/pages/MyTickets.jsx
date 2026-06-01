import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { Ticket, XCircle, CheckCircle, Clock } from 'lucide-react'

export default function MyTickets() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const { API } = useAuth()

  useEffect(() => {
    axios.get(`${API}/tickets/my-tickets`)
      .then(r => setTickets(r.data))
      .finally(() => setLoading(false))
  }, [])

  const cancelTicket = async (id) => {
    if (!confirm('Cancel this ticket?')) return
    try {
      await axios.put(`${API}/tickets/${id}/cancel`)
      setTickets(tickets.map(t => t._id === id ? { ...t, status: 'cancelled' } : t))
    } catch (err) {
      alert(err.response?.data?.error || 'Cancel failed')
    }
  }

  const statusColor = { confirmed: 'var(--green)', pending: 'var(--yellow)', used: 'var(--text-muted)', cancelled: 'var(--red)' }
  const statusIcon = { confirmed: <CheckCircle size={14} />, pending: <Clock size={14} />, cancelled: <XCircle size={14} />, used: <CheckCircle size={14} /> }

  if (loading) return <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>Loading tickets...</div>

  return (
    <div style={{ maxWidth: '700px', margin: '40px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>My Tickets 🎫</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>{tickets.length} ticket{tickets.length !== 1 ? 's' : ''} found</p>

      {tickets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px', background: 'var(--bg2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          <Ticket size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <div style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>No tickets yet</div>
          <div style={{ color: 'var(--text-muted)' }}>Book your first ticket to get started</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {tickets.map(ticket => (
            <div key={ticket._id} style={{ background: 'var(--bg2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'start', padding: '20px 24px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ fontWeight: 800, fontSize: '16px' }}>{ticket.bus?.busNumber || 'Bus'}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: statusColor[ticket.status], background: statusColor[ticket.status] + '15', padding: '3px 10px', borderRadius: '12px' }}>
                      {statusIcon[ticket.status]} {ticket.status}
                    </div>
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px' }}>{ticket.route?.name}</div>
                  <div style={{ display: 'flex', gap: '20px', fontSize: '13px' }}>
                    <div><span style={{ color: 'var(--text-muted)' }}>From: </span><strong>{ticket.fromStop}</strong></div>
                    <div><span style={{ color: 'var(--text-muted)' }}>To: </span><strong>{ticket.toStop}</strong></div>
                    <div><span style={{ color: 'var(--text-muted)' }}>Fare: </span><strong>₹{ticket.fare}</strong></div>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
                    Booked: {new Date(ticket.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                  {ticket.qrCode && <img src={ticket.qrCode} alt="QR" style={{ width: '80px', height: '80px', borderRadius: '6px' }} />}
                  {ticket.status === 'confirmed' && (
                    <button onClick={() => cancelTicket(ticket._id)} style={{ padding: '6px 14px', background: 'transparent', color: 'var(--red)', border: '1px solid var(--red)', borderRadius: '6px', fontSize: '12px', fontWeight: 600 }}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}