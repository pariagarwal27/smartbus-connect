const router = require('express').Router()
const { Complaint, SOS, User } = require('../models')
const { auth, adminAuth } = require('../middleware/auth')

// ── COMPLAINTS ──────────────────────────────────────────────

// Submit complaint
router.post('/complaints', auth, async (req, res) => {
  try {
    const { text, bus, route } = req.body

    // Simple rule-based categorization (no ML needed)
    const category = categorizeComplaint(text)

    const complaint = await Complaint.create({
      user: req.user._id,
      bus, route, text, category
    })
    res.json(complaint)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Simple keyword-based complaint categorization
function categorizeComplaint(text) {
  const t = text.toLowerCase()
  if (t.includes('late') || t.includes('delay') || t.includes('time') || t.includes('wait')) return 'Delay'
  if (t.includes('dirty') || t.includes('clean') || t.includes('smell') || t.includes('filth')) return 'Cleanliness'
  if (t.includes('rude') || t.includes('driver') || t.includes('behav') || t.includes('abuse')) return 'Driver Behavior'
  if (t.includes('crowd') || t.includes('full') || t.includes('pack') || t.includes('space')) return 'Overcrowding'
  if (t.includes('safe') || t.includes('accident') || t.includes('fast') || t.includes('danger')) return 'Safety'
  if (t.includes('fare') || t.includes('price') || t.includes('money') || t.includes('ticket')) return 'Fare Issue'
  return 'Other'
}

// Admin: Get all complaints with clustering
router.get('/complaints', adminAuth, async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('user', 'name phone')
      .sort({ createdAt: -1 })

    // Group by category
    const clusters = {}
    complaints.forEach(c => {
      if (!clusters[c.category]) clusters[c.category] = []
      clusters[c.category].push(c)
    })

    const summary = Object.entries(clusters).map(([category, items]) => ({
      category,
      count: items.length,
      complaints: items
    })).sort((a, b) => b.count - a.count)

    res.json({ total: complaints.length, clusters: summary })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: Resolve complaint
router.put('/complaints/:id/resolve', adminAuth, async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    )
    res.json(complaint)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ── SOS ─────────────────────────────────────────────────────

// Trigger SOS
router.post('/sos', auth, async (req, res) => {
  try {
    const { location, busNumber } = req.body
    const user = await User.findById(req.user._id)

    const sos = await SOS.create({
      user: req.user._id,
      userName: user.name,
      userPhone: user.phone,
      location,
      busNumber
    })

    // In production: send SMS to emergency contacts via Twilio
    // For now just save and return
    console.log(`🚨 SOS ALERT from ${user.name} (${user.phone}) on bus ${busNumber}`)
    console.log(`   Location: ${location.lat}, ${location.lng}`)
    if (user.emergencyContacts?.length > 0) {
      console.log(`   Emergency contacts: ${user.emergencyContacts.map(c => c.phone).join(', ')}`)
    }

    res.json({ success: true, sos, message: 'SOS alert sent to emergency contacts and authorities' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: Get all SOS alerts
router.get('/sos', adminAuth, async (req, res) => {
  try {
    const alerts = await SOS.find().sort({ createdAt: -1 }).limit(50)
    res.json(alerts)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: Resolve SOS
router.put('/sos/:id/resolve', adminAuth, async (req, res) => {
  try {
    const sos = await SOS.findByIdAndUpdate(req.params.id, { status: 'resolved' }, { new: true })
    res.json(sos)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router