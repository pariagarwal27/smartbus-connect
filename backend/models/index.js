const mongoose = require('mongoose')

// ── USER MODEL ──────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['passenger', 'admin'], default: 'passenger' },
  emergencyContacts: [{ name: String, phone: String }],
  createdAt: { type: Date, default: Date.now }
})

// ── ROUTE MODEL ─────────────────────────────────────────────
const routeSchema = new mongoose.Schema({
  routeNumber: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  stops: [{
    name: String,
    lat: Number,
    lng: Number,
    order: Number
  }],
  totalDistance: Number,
  avgDuration: Number, // minutes
  fare: Number,
  isActive: { type: Boolean, default: true }
})

// ── BUS MODEL ───────────────────────────────────────────────
const busSchema = new mongoose.Schema({
  busNumber: { type: String, required: true, unique: true },
  route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
  capacity: { type: Number, default: 50 },
  currentLocation: {
    lat: { type: Number, default: 0 },
    lng: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now }
  },
  currentStop: { type: Number, default: 0 }, // index in route stops
  speed: { type: Number, default: 0 },
  status: { type: String, enum: ['running', 'stopped', 'maintenance'], default: 'running' },
  driver: { name: String, phone: String },
  bookedSeats: { type: Number, default: 0 }
})

// crowd level virtual
busSchema.virtual('crowdLevel').get(function () {
  const ratio = this.bookedSeats / this.capacity
  if (ratio < 0.4) return 'Low'
  if (ratio < 0.7) return 'Medium'
  if (ratio < 0.9) return 'High'
  return 'Packed'
})
busSchema.set('toJSON', { virtuals: true })

// ── TICKET MODEL ────────────────────────────────────────────
const ticketSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true },
  route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true },
  fromStop: String,
  toStop: String,
  fare: Number,
  status: { type: String, enum: ['pending', 'confirmed', 'used', 'cancelled'], default: 'pending' },
  paymentId: String,
  qrCode: String,
  travelDate: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
})

// ── COMPLAINT MODEL ─────────────────────────────────────────
const complaintSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  bus: String,
  route: String,
  text: { type: String, required: true },
  category: { type: String, default: 'Uncategorized' }, // set by NLP
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  createdAt: { type: Date, default: Date.now }
})

// ── SOS MODEL ───────────────────────────────────────────────
const sosSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: String,
  userPhone: String,
  location: { lat: Number, lng: Number },
  busNumber: String,
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
})

module.exports = {
  User: mongoose.model('User', userSchema),
  Route: mongoose.model('Route', routeSchema),
  Bus: mongoose.model('Bus', busSchema),
  Ticket: mongoose.model('Ticket', ticketSchema),
  Complaint: mongoose.model('Complaint', complaintSchema),
  SOS: mongoose.model('SOS', sosSchema)
}