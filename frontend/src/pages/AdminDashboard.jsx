import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { Bus, Route, Users, AlertTriangle, MessageSquare, CheckCircle, BarChart3 } from 'lucide-react'

const crowdColor = { Low: '#00c853', Medium: '#ffab00', High: '#ff6d00', Packed: '#f44336' }
const categoryColors = {
  'Delay': '#1a73e8', 'Cleanliness': '#00c853', 'Driver Behavior': '#ff6b35',
  'Overcrowding': '#ffab00', 'Safety': '#f44336', 'Fare Issue': '#9c27b0', 'Other': '#607d8b'
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('fleet')
  const [fleetStats, setFleetStats] = useState(null)
  const [complaints, setComplaints] = useState(null)
  const [sosAlerts, setSosAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const { API } = useAuth()

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [fleet, comp, sos] = await Promise.all([
          axios.get(`${API}/admin/fleet-stats`),
          axios.get(`${API}/complaints`),
          axios.get(`${API}/sos`)
        ])
        setFleetStats(fleet.data)
        setComplaints(comp.data)
        setSosAlerts(sos.data)
      } catch (err) {
        console.error(err)
      }
      setLoading(false)
    }
    fetchAll()
    const interval = setInterval(fetchAll, 10000)
    return () => clearInterval(interval)
  }, [])

  const resolveComplaint = async (id) => {
    await axios.put(`${API}/complaints/${id}/resolve`)
    const res = await axios.get(`${API}/complaints`)
    setComplaints(res.data)
  }

  const resolveSOS = async (id) => {
    await axios.put(`${API}/sos/${id}/resolve`)
    setSosAlerts(sosAlerts.map(s => s._id === id ? { ...s, status: 'resolved' } : s))
  }

  const tabStyle = (t) => ({
    padding: '10px 20px', border: 'none', borderBottom: '2px solid',
    borderBottomColor: tab === t ? 'var(--primary)' : 'transparent',
    background: 'transparent', color: tab === t ? 'var(--primary)' : 'var(--text-muted)',
    fontWeight: tab === t ? 700 : 500, fontSize: '14px', cursor: 'pointer',
    fontFamily: 'var(--font)'
  })

  const statCard = (icon, label, value, color = 'var(--primary)') => (
    <div style={{ background: 'var(--bg2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '24px', boxShadow: 'var(--shadow)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div style={{ width: 40, height: 40, borderRadius: '10px', background: color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </div>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'var(--font-mono)', color }}>{value}</div>
    </div>
  )

  if (loading) return <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>Loading dashboard...</div>

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '4px' }}>Admin Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Transport Authority Control Panel</p>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--green)', background: 'rgba(0,200,83,0.1)', padding: '6px 14px', borderRadius: '20px', fontWeight: 600 }}>
          ● Live — Auto refreshes every 10s
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
        {statCard(<Bus size={20} color="var(--primary)" />, 'Total Buses', fleetStats?.totalBuses || 0)}
        {statCard(<CheckCircle size={20} color="var(--green)" />, 'Running', fleetStats?.runningBuses || 0, 'var(--green)')}
        {statCard(<AlertTriangle size={20} color="var(--red)" />, 'SOS Alerts', sosAlerts.filter(s => s.status === 'active').length, 'var(--red)')}
        {statCard(<MessageSquare size={20} color="var(--accent)" />, 'Open Complaints', complaints?.clusters?.reduce((a, c) => a + c.complaints.filter(x => x.status === 'open').length, 0) || 0, 'var(--accent)')}
      </div>

      {/* Tabs */}
      <div style={{ background: 'var(--bg2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--bg3)' }}>
          <button style={tabStyle('fleet')} onClick={() => setTab('fleet')}>🚌 Fleet Monitor</button>
          <button style={tabStyle('complaints')} onClick={() => setTab('complaints')}>📊 Complaints</button>
          <button style={tabStyle('sos')} onClick={() => setTab('sos')}>🚨 SOS Alerts</button>
        </div>

        <div style={{ padding: '24px' }}>
          {/* Fleet Tab */}
          {tab === 'fleet' && (
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Live Bus Fleet</h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {fleetStats?.buses?.map(bus => (
                  <div key={bus._id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', alignItems: 'center', gap: '16px', padding: '16px', background: 'var(--bg)', borderRadius: '10px', border: '1px solid var(--border)', fontSize: '14px' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{bus.busNumber}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{bus.route?.name || 'No route'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>STATUS</div>
                      <div style={{ fontWeight: 600, color: bus.status === 'running' ? 'var(--green)' : bus.status === 'stopped' ? 'var(--yellow)' : 'var(--red)', textTransform: 'capitalize' }}>{bus.status}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>CROWD</div>
                      <div style={{ fontWeight: 600, color: crowdColor[bus.crowdLevel] }}>{bus.crowdLevel || 'Low'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>CAPACITY</div>
                      <div style={{ background: 'var(--bg3)', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(bus.bookedSeats / bus.capacity) * 100}%`, background: crowdColor[bus.crowdLevel] || 'var(--primary)', borderRadius: '4px', transition: 'width 0.3s' }} />
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{bus.bookedSeats}/{bus.capacity}</div>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Driver: {bus.driver?.name || 'N/A'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Complaints Tab */}
          {tab === 'complaints' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Complaint Clusters</h3>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Total: {complaints?.total || 0} complaints</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {complaints?.clusters?.map(cluster => (
                  <div key={cluster.category} style={{ border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ padding: '14px 20px', background: categoryColors[cluster.category] + '10', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: categoryColors[cluster.category] }} />
                        <span style={{ fontWeight: 700, fontSize: '15px' }}>{cluster.category}</span>
                      </div>
                      <span style={{ background: categoryColors[cluster.category], color: 'white', padding: '3px 12px', borderRadius: '12px', fontSize: '13px', fontWeight: 700 }}>
                        {cluster.count} complaints
                      </span>
                    </div>
                    <div style={{ padding: '12px 20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {cluster.complaints.slice(0, 3).map(c => (
                        <div key={c._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', padding: '8px 0', borderBottom: '1px solid var(--bg3)' }}>
                          <span style={{ color: 'var(--text2)', flex: 1 }}>{c.text}</span>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginLeft: '16px', flexShrink: 0 }}>
                            <span style={{ fontSize: '11px', color: c.status === 'resolved' ? 'var(--green)' : 'var(--text-muted)' }}>{c.status}</span>
                            {c.status === 'open' && (
                              <button onClick={() => resolveComplaint(c._id)} style={{ fontSize: '11px', padding: '3px 10px', background: 'var(--green)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                Resolve
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      {cluster.count > 3 && <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '4px' }}>+{cluster.count - 3} more complaints</div>}
                    </div>
                  </div>
                ))}
                {(!complaints?.clusters || complaints.clusters.length === 0) && (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No complaints yet</div>
                )}
              </div>
            </div>
          )}

          {/* SOS Tab */}
          {tab === 'sos' && (
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>SOS Emergency Alerts</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {sosAlerts.map(sos => (
                  <div key={sos._id} style={{ padding: '16px 20px', borderRadius: '10px', border: `1px solid ${sos.status === 'active' ? 'var(--red)' : 'var(--border)'}`, background: sos.status === 'active' ? 'rgba(244,67,54,0.04)' : 'var(--bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <span style={{ fontWeight: 700 }}>🚨 {sos.userName}</span>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: sos.status === 'active' ? 'var(--red)' : 'var(--green)', background: sos.status === 'active' ? 'rgba(244,67,54,0.1)' : 'rgba(0,200,83,0.1)', padding: '2px 10px', borderRadius: '10px' }}>{sos.status}</span>
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        Phone: {sos.userPhone} | Bus: {sos.busNumber || 'Unknown'}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {new Date(sos.createdAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                    {sos.status === 'active' && (
                      <button onClick={() => resolveSOS(sos._id)} style={{ padding: '8px 16px', background: 'var(--green)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '13px' }}>
                        Mark Resolved
                      </button>
                    )}
                  </div>
                ))}
                {sosAlerts.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No SOS alerts — all safe ✅</div>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}