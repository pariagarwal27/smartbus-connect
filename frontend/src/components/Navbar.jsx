import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Bus, MapPin, Ticket, MessageSquare, LayoutDashboard, LogOut, LogIn } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  const navStyle = {
    background: 'var(--bg2)',
    borderBottom: '1px solid var(--border)',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '64px',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: 'var(--shadow)'
  }

  const linkStyle = (path) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    color: isActive(path) ? 'var(--primary)' : 'var(--text2)',
    background: isActive(path) ? 'rgba(26,115,232,0.08)' : 'transparent',
    transition: 'all 0.2s'
  })

  return (
    <nav style={navStyle}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: 36, height: 36, background: 'var(--primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Bus size={20} color="white" />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '16px', color: 'var(--primary)' }}>SmartBus</div>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '-2px' }}>Connect</div>
        </div>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <Link to="/track" style={linkStyle('/track')}><MapPin size={16} />Track</Link>
        {user && <Link to="/book" style={linkStyle('/book')}><Ticket size={16} />Book</Link>}
        {user && <Link to="/tickets" style={linkStyle('/tickets')}><Ticket size={16} />My Tickets</Link>}
        {user && <Link to="/complaints" style={linkStyle('/complaints')}><MessageSquare size={16} />Complaints</Link>}
        {user?.role === 'admin' && <Link to="/admin" style={linkStyle('/admin')}><LayoutDashboard size={16} />Admin</Link>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {user ? (
          <>
            <div style={{ fontSize: '13px', color: 'var(--text2)', padding: '6px 12px', background: 'var(--bg3)', borderRadius: '8px' }}>
              👋 {user.name.split(' ')[0]}
            </div>
            <button
              onClick={() => { logout(); navigate('/') }}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text2)', fontSize: '14px' }}
            >
              <LogOut size={16} />Logout
            </button>
          </>
        ) : (
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px', background: 'var(--primary)', color: 'white', fontSize: '14px', fontWeight: 600 }}>
            <LogIn size={16} />Login
          </Link>
        )}
      </div>
    </nav>
  )
}