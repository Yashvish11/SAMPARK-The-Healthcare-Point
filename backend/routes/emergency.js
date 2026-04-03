const express = require('express');
const Emergency = require('../models/Emergency');
const Hospital = require('../models/Hospital');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create emergency request
router.post('/', auth, async (req, res) => {
  try {
    const { location, description, priority } = req.body;

    if (!location || !location.latitude || !location.longitude) {
      return res.status(400).json({ message: 'Location is required' });
    }

    if (!description) {
      return res.status(400).json({ message: 'Description is required' });
    }

    // Find nearest hospital with emergency services
    const nearestHospital = await Hospital.findOne({
      isEmergencyAvailable: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [location.longitude, location.latitude]
          },
          $maxDistance: 50000 // 50km radius
        }
      }
    });

    // Calculate priority score
    let priorityScore = 0;
    const priorityMap = { 'low': 1, 'medium': 2, 'high': 3, 'critical': 4 };
    priorityScore = priorityMap[priority] || 2;

    const emergency = new Emergency({
      patient: req.user._id,
      location: {
        latitude: location.latitude,
        longitude: location.longitude
      },
      description,
      priority: priority || 'medium',
      assignedHospital: nearestHospital ? nearestHospital._id : null,
      status: 'pending'
    });

    await emergency.save();

    const populatedEmergency = await Emergency.findById(emergency._id)
      .populate('patient', 'name email phone')
      .populate('assignedHospital', 'name address location phone');

    res.status(201).json({
      ...populatedEmergency.toObject(),
      message: nearestHospital 
        ? `Emergency request created. Nearest hospital: ${nearestHospital.name}`
        : 'Emergency request created. Please contact emergency services directly.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all emergencies (for admin/doctors)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'doctor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { status, priority } = req.query;
    let query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const emergencies = await Emergency.find(query)
      .populate('patient', 'name email phone')
      .populate('assignedHospital', 'name address location phone')
      .sort({ priority: -1, createdAt: -1 });

    res.json(emergencies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's emergencies
router.get('/my-emergencies', auth, async (req, res) => {
  try {
    const emergencies = await Emergency.find({ patient: req.user._id })
      .populate('assignedHospital', 'name address location phone')
      .sort({ createdAt: -1 });

    res.json(emergencies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update emergency status (admin/doctor only)
router.put('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'doctor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { status } = req.body;
    const emergency = await Emergency.findById(req.params.id);

    if (!emergency) {
      return res.status(404).json({ message: 'Emergency not found' });
    }

    emergency.status = status;
    if (status === 'resolved') {
      emergency.resolvedAt = new Date();
      if (emergency.createdAt) {
        emergency.responseTime = Math.floor((new Date() - emergency.createdAt) / 1000); // in seconds
      }
    }

    await emergency.save();

    res.json(emergency);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;




