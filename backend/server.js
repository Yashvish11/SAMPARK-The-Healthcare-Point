const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const { connectMongo, disconnectMongo, getDefaultMongoUri } = require('./config/database');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/hospitals', require('./routes/hospitals'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/emergency', require('./routes/emergency'));

app.get('/', (req, res) => {
  res.send('Sampark backend is running');
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('send-message', (data) => {
    io.to(data.roomId).emit('receive-message', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

function hours(open = '09:00', close = '18:00', closed = false) {
  return { open, close, closed };
}

async function seedSampleDataIfNeeded() {
  if (getDefaultMongoUri() !== 'memory') return;

  const Hospital = require('./models/Hospital');
  const Doctor = require('./models/Doctor');

  const hospitalCount = await Hospital.countDocuments();
  if (hospitalCount > 0) return;

  const hospitals = await Hospital.insertMany([
    {
      name: 'Sampark City Care Hospital',
      category: 'general',
      address: {
        street: 'MG Road',
        city: 'Pune',
        state: 'MH',
        zipCode: '411001',
        fullAddress: 'MG Road, Pune, MH 411001'
      },
      location: { latitude: 18.5204, longitude: 73.8567 },
      phone: '+91 98765 43210',
      email: 'citycare@sampark.local',
      description: 'Multi-specialty hospital with 24x7 emergency.',
      facilities: ['Emergency', 'ICU', 'Laboratory', 'Pharmacy', 'Radiology'],
      operatingHours: {
        monday: hours(),
        tuesday: hours(),
        wednesday: hours(),
        thursday: hours(),
        friday: hours(),
        saturday: hours('10:00', '16:00'),
        sunday: hours('', '', true)
      },
      rating: 4.4,
      totalReviews: 128,
      isEmergencyAvailable: true
    },
    {
      name: 'Sampark Heart & Neuro Clinic',
      category: 'cardiology',
      address: {
        street: 'FC Road',
        city: 'Pune',
        state: 'MH',
        zipCode: '411004',
        fullAddress: 'FC Road, Pune, MH 411004'
      },
      location: { latitude: 18.5149, longitude: 73.8413 },
      phone: '+91 91234 56789',
      email: 'heartneuro@sampark.local',
      description: 'Cardiology + neurology OPD with modern diagnostics.',
      facilities: ['ECG', 'Echo', 'Stress Test', 'Neurology OPD'],
      operatingHours: {
        monday: hours('10:00', '19:00'),
        tuesday: hours('10:00', '19:00'),
        wednesday: hours('10:00', '19:00'),
        thursday: hours('10:00', '19:00'),
        friday: hours('10:00', '19:00'),
        saturday: hours('10:00', '15:00'),
        sunday: hours('', '', true)
      },
      rating: 4.2,
      totalReviews: 76,
      isEmergencyAvailable: false
    },
    {
      name: 'Sampark Kids Clinic',
      category: 'pediatric',
      address: {
        street: 'Baner Road',
        city: 'Pune',
        state: 'MH',
        zipCode: '411045',
        fullAddress: 'Baner Road, Pune, MH 411045'
      },
      location: { latitude: 18.559, longitude: 73.7868 },
      phone: '+91 90000 11122',
      email: 'kids@sampark.local',
      description: 'Pediatric OPD, vaccinations and child wellness.',
      facilities: ['Vaccination', 'Pediatric OPD', 'Nebulization'],
      operatingHours: {
        monday: hours('09:30', '17:30'),
        tuesday: hours('09:30', '17:30'),
        wednesday: hours('09:30', '17:30'),
        thursday: hours('09:30', '17:30'),
        friday: hours('09:30', '17:30'),
        saturday: hours('10:00', '14:00'),
        sunday: hours('', '', true)
      },
      rating: 4.6,
      totalReviews: 94,
      isEmergencyAvailable: false
    }
  ]);

  const [h1, h2, h3] = hospitals;

  const doctors = await Doctor.insertMany([
    {
      name: 'Aarav Sharma',
      specialization: 'General Physician',
      qualification: 'MBBS',
      experience: 7,
      hospital: h1._id,
      email: 'aarav.sharma@sampark.local',
      phone: '+91 81111 22233',
      consultationFee: 400
    },
    {
      name: 'Drishti Kulkarni',
      specialization: 'Orthopedic',
      qualification: 'MBBS, MS (Ortho)',
      experience: 9,
      hospital: h1._id,
      email: 'drishti.k@sampark.local',
      phone: '+91 82222 33344',
      consultationFee: 600
    },
    {
      name: 'Kabir Mehta',
      specialization: 'Cardiologist',
      qualification: 'MBBS, MD, DM (Cardiology)',
      experience: 11,
      hospital: h2._id,
      email: 'kabir.mehta@sampark.local',
      phone: '+91 83333 44455',
      consultationFee: 900
    },
    {
      name: 'Ananya Iyer',
      specialization: 'Neurologist',
      qualification: 'MBBS, MD, DM (Neurology)',
      experience: 10,
      hospital: h2._id,
      email: 'ananya.iyer@sampark.local',
      phone: '+91 84444 55566',
      consultationFee: 1000
    },
    {
      name: 'Meera Joshi',
      specialization: 'Pediatrician',
      qualification: 'MBBS, DCH',
      experience: 8,
      hospital: h3._id,
      email: 'meera.joshi@sampark.local',
      phone: '+91 85555 66677',
      consultationFee: 500
    }
  ]);

  const byHospital = doctors.reduce((acc, d) => {
    const key = String(d.hospital);
    acc[key] = acc[key] || [];
    acc[key].push(d._id);
    return acc;
  }, {});

  for (const h of hospitals) {
    const ids = byHospital[String(h._id)] || [];
    await Hospital.findByIdAndUpdate(h._id, { $set: { doctors: ids } });
  }

  console.log(`Seeded sample data (memory DB): hospitals=${hospitals.length}, doctors=${doctors.length}`);
}

async function shutdown(signal) {
  try {
    console.log(`Shutting down (${signal})...`);
    await disconnectMongo();
  } finally {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

async function start() {
  try {
    await connectMongo();
    await seedSampleDataIfNeeded();
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.error(
      'Fix: set MONGODB_URI=memory in backend/.env, or run npm run mongo:up (Docker), or use a MongoDB Atlas URI — see backend/.env.example.'
    );
    process.exit(1);
  }

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start();

module.exports = { app, io };




