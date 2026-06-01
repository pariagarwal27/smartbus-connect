require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const http = require('http')
const WebSocket = require('ws')
const cron = require('node-cron')
const { Bus, Route } = require('./models')

const app = express()
const server = http.createServer(app)

// ── MIDDLEWARE ──────────────────────────────────────────────
app.use(cors())
app.use(express.json())

// ── ROUTES ──────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'))
app.use('/api', require('./routes/buses'))
app.use('/api/tickets', require('./routes/tickets'))
app.use('/api', require('./routes/complaints'))

app.get('/', (req, res) => res.json({ message: 'SmartBus API running 🚌' }))

// ── WEBSOCKET for live bus tracking ─────────────────────────
const wss = new WebSocket.Server({ server })

wss.on('connection', (ws) => {
  console.log('Client connected to live tracking')

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message)
      if (data.type === 'subscribe') {
        ws.routeId = data.routeId // subscribe to specific route
      }
    } catch (e) {}
  })

  ws.on('close', () => console.log('Client disconnected'))
})

// Broadcast bus locations every 3 seconds
const broadcastBusLocations = async () => {
  try {
    const buses = await Bus.find({ status: 'running' }).populate('route')
    const payload = JSON.stringify({
      type: 'bus_locations',
      data: buses,
      timestamp: new Date().toISOString()
    })

    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload)
      }
    })
  } catch (err) {
    console.error('Broadcast error:', err.message)
  }
}

setInterval(broadcastBusLocations, 3000)

// ── SIMULATE BUS MOVEMENT (for demo) ────────────────────────
// In production this would come from real GPS devices
const simulateBusMovement = async () => {
  try {
    const buses = await Bus.find({ status: 'running' }).populate('route')

    for (const bus of buses) {
      if (!bus.route || !bus.route.stops || bus.route.stops.length === 0) continue

      const stops = bus.route.stops
      const currentIdx = bus.currentStop || 0
      const nextIdx = (currentIdx + 1) % stops.length

      const current = stops[currentIdx]
      const next = stops[nextIdx]

      if (!current || !next) continue

      // Move bus slightly toward next stop
      const newLat = bus.currentLocation.lat + (next.lat - current.lat) * 0.1
      const newLng = bus.currentLocation.lng + (next.lng - current.lng) * 0.1

      // Check if reached next stop (within 0.001 degrees)
      const dist = Math.abs(newLat - next.lat) + Math.abs(newLng - next.lng)
      const newStop = dist < 0.002 ? nextIdx : currentIdx

      await Bus.findByIdAndUpdate(bus._id, {
        'currentLocation.lat': newLat,
        'currentLocation.lng': newLng,
        'currentLocation.updatedAt': new Date(),
        currentStop: newStop,
        speed: 20 + Math.random() * 10
      })
    }
  } catch (err) {
    console.error('Simulation error:', err.message)
  }
}

setInterval(simulateBusMovement, 5000)

// ── SEED DATA ────────────────────────────────────────────────
const seedData = async () => {
  try {
    const routeCount = await Route.countDocuments()
    if (routeCount > 0) return // already seeded

    console.log('Seeding demo data...')

    // Create demo routes for a generic Indian city
    const route1 = await Route.create({
      routeNumber: 'R1',
      name: 'City Center → Railway Station',
      stops: [
        { name: 'City Center', lat: 26.9124, lng: 75.7873, order: 0 },
        { name: 'Main Market', lat: 26.9200, lng: 75.7920, order: 1 },
        { name: 'Hospital Road', lat: 26.9280, lng: 75.7980, order: 2 },
        { name: 'Gandhi Nagar', lat: 26.9350, lng: 75.8020, order: 3 },
        { name: 'Railway Station', lat: 26.9200, lng: 75.7873, order: 4 }
      ],
      totalDistance: 8,
      avgDuration: 40,
      fare: 20,
      isActive: true
    })

    const route2 = await Route.create({
      routeNumber: 'R2',
      name: 'University → Bus Stand',
      stops: [
        { name: 'University Gate', lat: 26.8900, lng: 75.8100, order: 0 },
        { name: 'College Road', lat: 26.8980, lng: 75.8050, order: 1 },
        { name: 'Police Station', lat: 26.9050, lng: 75.7990, order: 2 },
        { name: 'Old City', lat: 26.9100, lng: 75.7950, order: 3 },
        { name: 'Central Bus Stand', lat: 26.9124, lng: 75.7873, order: 4 }
      ],
      totalDistance: 6,
      avgDuration: 30,
      fare: 15,
      isActive: true
    })

    // Create demo buses
    await Bus.create({
      busNumber: 'RJ-14-1001',
      route: route1._id,
      capacity: 50,
      currentLocation: { lat: 26.9124, lng: 75.7873 },
      currentStop: 0,
      status: 'running',
      driver: { name: 'Ramesh Kumar', phone: '9876543210' },
      bookedSeats: 12
    })

    await Bus.create({
      busNumber: 'RJ-14-1002',
      route: route1._id,
      capacity: 50,
      currentLocation: { lat: 26.9280, lng: 75.7980 },
      currentStop: 2,
      status: 'running',
      driver: { name: 'Suresh Singh', phone: '9876543211' },
      bookedSeats: 38
    })

    await Bus.create({
      busNumber: 'RJ-14-2001',
      route: route2._id,
      capacity: 40,
      currentLocation: { lat: 26.8980, lng: 75.8050 },
      currentStop: 1,
      status: 'running',
      driver: { name: 'Mohan Lal', phone: '9876543212' },
      bookedSeats: 35
    })

    await Bus.create({
      busNumber: 'RJ-14-2002',
      route: route2._id,
      capacity: 40,
      currentLocation: { lat: 26.9050, lng: 75.7990 },
      currentStop: 2,
      status: 'stopped',
      driver: { name: 'Vijay Sharma', phone: '9876543213' },
      bookedSeats: 5
    })

    console.log('✅ Demo data seeded!')
  } catch (err) {
    console.error('Seed error:', err.message)
  }
}

// ── CONNECT DB & START SERVER ────────────────────────────────
mongoose.connect(process.env.MONGODB_URL || 'mongodb://localhost:27017/smartbus')
  .then(async () => {
    console.log('✅ MongoDB connected')
    await seedData()
    const PORT = process.env.PORT || 5000
    server.listen(PORT, () => {
      console.log(`🚌 SmartBus server running on http://localhost:${PORT}`)
      console.log(`🔌 WebSocket ready for live tracking`)
    })
  })
  .catch(err => console.error('MongoDB error:', err.message))