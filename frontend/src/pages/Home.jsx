import { Link } from 'react-router-dom'
import { MapPin, Ticket, Shield, Wifi, BarChart3, MessageSquare } from 'lucide-react'

export default function Home() {
  const features = [
    { icon: <MapPin size={28} color="var(--primary)" />, title: 'Live Bus Tracking', desc: 'See all buses moving in real time on an interactive map' },
    { icon: <Ticket size={28} color="var(--accent)" />, title: 'Digital Ticket Booking', desc: 'Book tickets instantly and get QR code for boarding' },
    { icon: <BarChart3 size={28} color="var(--green)" />, title: 'Crowd Level', desc: 'Know how crowded a bus is before you board' },
    { icon: <Shield size={28} color="var(--red)" />, title: 'SOS Safety Button', desc: 'One tap emergency alert to contacts and authorities' },
    { icon: <Wifi size={28} color="var(--yellow)" />, title: 'Low Bandwidth', desc: 'Optimized for 2G networks — works everywhere in the city' },
    { icon: <MessageSquare size={28} color="#9c27b0" />, title: 'Smart Complaints', desc: 'Auto-categorized complaints for faster resolution' },
  ]

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '60px 24px' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '80px' }}>
        <div style={{ display: 'inline-block', background: 'rgba(26,115,232,0.1)', color: 'var(--primary)', padding: '6px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: 600, marginBottom: '20px' }}>
          🚌 Smart Public Transport
        </div>
        <h1 style={{ fontSize: '52px', fontWeight: 800, lineHeight: 1.15, marginBottom: '20px', color: 'var(--text)' }}>
          Your City's Bus System,<br />
          <span style={{ color: 'var(--primary)' }}>Finally Smart</span>
        </h1>
        <p style={{ fontSize: '18px', color: 'var(--text2)', maxWidth: '520px', margin: '0 auto 36px', lineHeight: 1.6 }}>
          Real-time tracking, digital tickets, crowd alerts, and safety features — all in one app built for Indian tier-2 cities.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/track" style={{ padding: '14px 28px', background: 'var(--primary)', color: 'white', borderRadius: '10px', fontWeight: 700, fontSize: '15px' }}>
            Track Buses Live →
          </Link>
          <Link to="/register" style={{ padding: '14px 28px', background: 'white', color: 'var(--primary)', borderRadius: '10px', fontWeight: 700, fontSize: '15px', border: '2px solid var(--primary)' }}>
            Get Started Free
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '80px' }}>
        {[
          { num: '50+', label: 'Buses Tracked' },
          { num: '10+', label: 'Routes Covered' },
          { num: '2G', label: 'Network Ready' }
        ].map((s, i) => (
          <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '28px', textAlign: 'center', boxShadow: 'var(--shadow)' }}>
            <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>{s.num}</div>
            <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <h2 style={{ fontSize: '28px', fontWeight: 800, textAlign: 'center', marginBottom: '40px' }}>Everything You Need</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
        {features.map((f, i) => (
          <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '28px', boxShadow: 'var(--shadow)' }}>
            <div style={{ marginBottom: '16px' }}>{f.icon}</div>
            <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '8px' }}>{f.title}</div>
            <div style={{ fontSize: '14px', color: 'var(--text2)', lineHeight: 1.6 }}>{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}