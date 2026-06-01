const router = require('express').Router()
const { Ticket, Bus, Route } = require('../models')
const { auth, adminAuth } = require('../middleware/auth')
const QRCode = require('qrcode')

// Book ticket (without Razorpay for simplicity - can add later)
router.post('/book', auth, async (req, res) => {
  try {
    const { busId, routeId, fromStop, toStop, fare } = req.body

    // Generate QR code
    const ticketData = {
      userId: req.user._id,
      busId,
      routeId,
      fromStop,
      toStop,
      fare,
      timestamp: new Date().toISOString()
    }
    const qrCode = await QRCode.toDataURL(JSON.stringify(ticketData))

    const ticket = await Ticket.create({
      user: req.user._id,
      bus: busId,
      route: routeId,
      fromStop,
      toStop,
      fare,
      status: 'confirmed',
      qrCode,
      paymentId: 'DEMO_' + Date.now()
    })

    // Update booked seats on bus
    await Bus.findByIdAndUpdate(busId, { $inc: { bookedSeats: 1 } })

    await ticket.populate(['bus', 'route'])
    res.json(ticket)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get my tickets
router.get('/my-tickets', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find({ user: req.user._id })
      .populate('bus')
      .populate('route')
      .sort({ createdAt: -1 })
    res.json(tickets)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Cancel ticket
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ _id: req.params.id, user: req.user._id })
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' })
    if (ticket.status === 'used') return res.status(400).json({ error: 'Cannot cancel used ticket' })

    ticket.status = 'cancelled'
    await ticket.save()

    // Release seat
    await Bus.findByIdAndUpdate(ticket.bus, { $inc: { bookedSeats: -1 } })
    res.json(ticket)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: All tickets
router.get('/all', adminAuth, async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate('user', 'name email phone')
      .populate('bus')
      .populate('route')
      .sort({ createdAt: -1 })
      .limit(100)
    res.json(tickets)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router