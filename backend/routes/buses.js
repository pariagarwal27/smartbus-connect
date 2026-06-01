const router = require('express').Router()
const { Bus, Route } = require('../models')
const { auth, adminAuth } = require('../middleware/auth')

// Get all routes
router.get('/routes', async (req, res) => {
  try {
    const routes = await Route.find({ isActive: true })
    res.json(routes)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get single route
router.get('/routes/:id', async (req, res) => {
  try {
    const route = await Route.findById(req.params.id)
    res.json(route)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get all buses (with live data)
router.get('/buses', async (req, res) => {
  try {
    const buses = await Bus.find({ status: 'running' }).populate('route')
    res.json(buses)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get buses by route
router.get('/buses/route/:routeId', async (req, res) => {
  try {
    const buses = await Bus.find({ route: req.params.routeId, status: 'running' }).populate('route')
    res.json(buses)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get single bus with ETA calculation
router.get('/buses/:id', async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id).populate('route')
    if (!bus) return res.status(404).json({ error: 'Bus not found' })

    // Simple ETA calculation
    // Average speed 20 km/h in city, calculate based on stops remaining
    const route = bus.route
    const stopsRemaining = route ? route.stops.length - bus.currentStop : 0
    const avgTimePerStop = route ? (route.avgDuration / route.stops.length) : 5
    const etaMinutes = Math.round(stopsRemaining * avgTimePerStop)

    res.json({ ...bus.toJSON(), etaMinutes, stopsRemaining })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: Create route
router.post('/routes', adminAuth, async (req, res) => {
  try {
    const route = await Route.create(req.body)
    res.json(route)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: Create bus
router.post('/buses', adminAuth, async (req, res) => {
  try {
    const bus = await Bus.create(req.body)
    res.json(bus)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: Update bus location (simulate GPS)
router.put('/buses/:id/location', adminAuth, async (req, res) => {
  try {
    const { lat, lng, currentStop, speed } = req.body
    const bus = await Bus.findByIdAndUpdate(
      req.params.id,
      {
        'currentLocation.lat': lat,
        'currentLocation.lng': lng,
        'currentLocation.updatedAt': new Date(),
        currentStop,
        speed
      },
      { new: true }
    ).populate('route')
    res.json(bus)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: Fleet stats
router.get('/admin/fleet-stats', adminAuth, async (req, res) => {
  try {
    const totalBuses = await Bus.countDocuments()
    const runningBuses = await Bus.countDocuments({ status: 'running' })
    const stoppedBuses = await Bus.countDocuments({ status: 'stopped' })
    const maintenanceBuses = await Bus.countDocuments({ status: 'maintenance' })
    const totalRoutes = await Route.countDocuments({ isActive: true })
    const buses = await Bus.find().populate('route')

    res.json({
      totalBuses, runningBuses, stoppedBuses, maintenanceBuses, totalRoutes,
      buses
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router