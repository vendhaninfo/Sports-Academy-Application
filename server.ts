import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;
let dbConnected = false;

if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => {
      console.log('Connected to MongoDB');
      dbConnected = true;
    })
    .catch(err => console.error('MongoDB connection error:', err));
} else {
  console.log('MONGODB_URI not found. Running in mock mode.');
}

// Schemas with buffering disabled to fail fast if connection is down
const studentSchema = new mongoose.Schema({
  name: String,
  role: { type: String, default: 'student' },
  age: Number,
  gender: String,
  parentPhone: String,
  address: String,
  sports: [String],
  feeStatus: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now }
}, { bufferCommands: false });

const attendanceSchema = new mongoose.Schema({
  studentId: String,
  sportId: String,
  date: String,
  status: String,
  markedBy: String
}, { bufferCommands: false });

const paymentSchema = new mongoose.Schema({
  studentId: String,
  amount: Number,
  month: String,
  paymentMode: String,
  paymentDate: { type: Date, default: Date.now }
}, { bufferCommands: false });

const sportSchema = new mongoose.Schema({
  name: String,
  coach: String,
  schedule: String,
  fee: Number,
  icon: String
}, { bufferCommands: false });

const eventSchema = new mongoose.Schema({
  name: String,
  sport: String,
  date: String,
  venue: String,
  image: String,
  description: String,
  participants: [{
    studentId: String,
    achievement: String
  }]
}, { bufferCommands: false });

const Student = mongoose.model('Student', studentSchema);
const Attendance = mongoose.model('Attendance', attendanceSchema);
const Payment = mongoose.model('Payment', paymentSchema);
const Sport = mongoose.model('Sport', sportSchema);
const Event = mongoose.model('Event', eventSchema);

// Middleware to check DB connection
const checkConnection = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (mongoose.connection.readyState !== 1) {
    // If not connected, return mock empty arrays or 503 instead of timing out
    if (req.method === 'GET') {
      return res.json([]);
    }
    return res.status(503).json({ error: 'Database not connected' });
  }
  next();
};

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' 
  });
});

app.get('/api/students', checkConnection, async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) { res.status(500).json([]); }
});

app.post('/api/students', checkConnection, async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.json(student);
  } catch (err) { res.status(500).json({ error: 'Failed to save' }); }
});

app.put('/api/students/:id', checkConnection, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(student);
  } catch (err) { res.status(500).json({ error: 'Failed to update' }); }
});

app.get('/api/attendance', checkConnection, async (req, res) => {
  try {
    const records = await Attendance.find();
    res.json(records);
  } catch (err) { res.status(500).json([]); }
});

app.post('/api/attendance', checkConnection, async (req, res) => {
  try {
    const { studentId, date, sportId, status, markedBy } = req.body;
    await Attendance.findOneAndUpdate(
      { studentId, date, sportId },
      { status, markedBy },
      { upsert: true, new: true }
    );
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: 'Failed to mark attendance' }); }
});

app.get('/api/payments', checkConnection, async (req, res) => {
  try {
    const payments = await Payment.find();
    res.json(payments);
  } catch (err) { res.status(500).json([]); }
});

app.post('/api/payments', checkConnection, async (req, res) => {
  try {
    const payment = new Payment(req.body);
    await payment.save();
    await Student.findByIdAndUpdate(req.body.studentId, { feeStatus: 'paid' });
    res.json(payment);
  } catch (err) { res.status(500).json({ error: 'Failed to process payment' }); }
});

app.get('/api/sports', checkConnection, async (req, res) => {
  try {
    const sports = await Sport.find();
    res.json(sports);
  } catch (err) { res.status(500).json([]); }
});

app.post('/api/sports', checkConnection, async (req, res) => {
  try {
    const sport = new Sport(req.body);
    await sport.save();
    res.json(sport);
  } catch (err) { res.status(500).json({ error: 'Failed to save sport' }); }
});

app.put('/api/sports/:id', checkConnection, async (req, res) => {
  try {
    const sport = await Sport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(sport);
  } catch (err) { res.status(500).json({ error: 'Failed to update sport' }); }
});

app.delete('/api/sports/:id', checkConnection, async (req, res) => {
  try {
    await Sport.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: 'Failed to delete sport' }); }
});

app.delete('/api/students/:id', checkConnection, async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: 'Failed to delete' }); }
});

// Event Routes
app.get('/api/events', checkConnection, async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (err) { res.status(500).json([]); }
});

app.post('/api/events', checkConnection, async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.json(event);
  } catch (err) { res.status(500).json({ error: 'Failed to save event' }); }
});

app.put('/api/events/:id', checkConnection, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(event);
  } catch (err) { res.status(500).json({ error: 'Failed to update event' }); }
});

app.delete('/api/events/:id', checkConnection, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: 'Failed to delete event' }); }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
