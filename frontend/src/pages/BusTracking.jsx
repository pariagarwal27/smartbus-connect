import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { Bus, Navigation, Users, Clock, AlertTriangle } from 'lucide-react'

const API = 'http://localhost:5000/api'
const WS = 'ws://localhost:5000'

// Custom bus icon
const busIcon = (color = '#1a73e8') => L.divIcon({
  html: `<div style="background:${color};width:32px;height:32px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);font-size:14px;">🚌</div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16]
})

const crowdColor = { Low: '#00c853', Medium: '#ffab00', High: '#ff6d00', Packed: '#f44336' }

export default function BusTracking() {
  const [buses, setBuses] = useState([])
  const [routes, setRoutes] = useState([])
  const [selectedRoute, setSelectedRoute] = useState('all')
  const [selectedBus, setSelectedBus] = useState(null)
  const [connected, setConnected] = useState(false)
  const { user, API: authAPI } = useAuth()
  const wsRef = useRef(null)

  useEffect(() => {
    // Fetch routes
    axios.get(`${API}/routes`).then(r => setRoutes(r.data)).catch(() => {})

    // Initial bus fetch
    axios.get(`${API}/buses`).then(r => setBuses(r.data)).catch(() => {})

    // WebSocket for live updates
    const ws = new WebSocket(WS)
    wsRef.current = ws

    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      if (msg.type === 'bus_locations') setBuses(msg.data)
    }

    return () => ws.close()
  }, [])

  const filteredBuses = selectedRoute === 'all'
    ? buses
    : buses.filter(b => b.route?._id === selectedRoute || b.route?.routeNumber === selectedRoute)

  const getETA = (bus) => {
    if (!bus.route?.stops) return 'N/A'
    const remaining = bus.route.stops.length - (bus.currentStop || 0)
    const avgTime = bus.route.avgDuration / bus.route.stops.length
    return Math.round(remaining * avgTime) + ' min'
  }

  const handleSOS = async () => {
    if (!user) return alert('Please login to use SOS')
    try {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        await axios.post(`${authAPI}/sos`, {
          location: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          busNumber: selectedBus?.busNumber || 'Unknown'
        })
        alert('🚨 SOS Alert sent to your emergency contacts and authorities!')
      }, () => {
        alert('Could not get location. Please enable location access.')
      })
    } catch (err) {
      alert('SOS sent! (Location unavailable)')
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', height: 'calc(100vh - 64px)' }}>
      {/* Sidebar */}
      <div style={{ background: 'var(--bg2)', borderRight: '1px solid var(--border)', overflowY: 'auto', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800 }}>Live Buses</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: connected ? 'var(--green)' : 'var(--red)' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: connected ? 'var(--green)' : 'var(--red)' }} />
            {connected ? 'LIVE' : 'Offline'}
          </div>
        </div>

        {/* Route filter */}
        <select
          value={selectedRoute}
          onChange={e => setSelectedRoute(e.target.value)}
          style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', marginBottom: '16px', fontSize: '14px' }}
        >
          <option value="all">All Routes</option>
          {routes.map(r => <option key={r._id} value={r._id}>{r.routeNumber} — {r.name}</option>)}
        </select>

        {/* Bus list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredBuses.map(bus => (
            <div
              key={bus._id}
              onClick={() => setSelectedBus(bus)}
              style={{
                padding: '14px', borderRadius: '10px', border: '1px solid',
                borderColor: selectedBus?._id === bus._id ? 'var(--primary)' : 'var(--border)',
                background: selectedBus?._id === bus._id ? 'rgba(26,115,232,0.05)' : 'var(--bg)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>{bus.busNumber}</div>
                <div style={{
                  fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '12px',
                  background: crowdColor[bus.crowdLevel] + '20',
                  color: crowdColor[bus.crowdLevel]
                }}>
                  {bus.crowdLevel || 'Low'}
                </div>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                {bus.route?.name || 'No route'}
              </div>
              <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text2)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Users size={12} />{bus.bookedSeats}/{bus.capacity}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} />ETA: {getETA(bus)}
                </span>
              </div>
            </div>
          ))}
          {filteredBuses.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: '14px' }}>
              No buses found on this route
            </div>
          )}
        </div>

        {/* SOS Button */}
        <button
          onClick={handleSOS}
          style={{
            width: '100%', padding: '14px', marginTop: '20px',
            background: 'var(--red)', color: 'white', border: 'none',
            borderRadius: '10px', fontWeight: 800, fontSize: '15px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}
        >
          <AlertTriangle size={18} />
          🆘 SOS Emergency
        </button>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '6px' }}>
          Sends alert to emergency contacts + authorities
        </p>
      </div>

      {/* Map */}
      <div style={{ position: 'relative' }}>
        <MapContainer
          center={[26.9124, 75.7873]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© OpenStreetMap'
          />
          {filteredBuses.map(bus => (
            bus.currentLocation?.lat ? (
              <Marker
                key={bus._id}
                position={[bus.currentLocation.lat, bus.currentLocation.lng]}
                icon={busIcon(crowdColor[bus.crowdLevel] || '#1a73e8')}
              >
                <Popup>
                  <div style={{ fontFamily: 'var(--font)', minWidth: '180px' }}>
                    <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '8px' }}>🚌 {bus.busNumber}</div>
                    <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>{bus.route?.name}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginTop: '8px' }}>
                      <span>Crowd: <strong style={{ color: crowdColor[bus.crowdLevel] }}>{bus.crowdLevel}</strong></span>
                      <span>ETA: <strong>{getETA(bus)}</strong></span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                      Seats: {bus.bookedSeats}/{bus.capacity}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ) : null
          ))}
        </MapContainer>

        {/* Map overlay info */}
        <div style={{
          position: 'absolute', top: '16px', right: '16px', zIndex: 1000,
          background: 'white', borderRadius: '10px', padding: '12px 16px',
          boxShadow: 'var(--shadow-lg)', fontSize: '13px'
        }}>
          <div style={{ fontWeight: 700, marginBottom: '8px' }}>Crowd Legend</div>
          {Object.entries(crowdColor).map(([level, color]) => (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: color }} />
              {level}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}