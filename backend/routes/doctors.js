const express = require('express');
const Doctor = require('../models/Doctor');
const cache = require('../cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();
const KEY = 'doctors:all';

router.get('/', asyncHandler(async (req, res) => {
  const cached = cache.get(KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, data: cached });
  }
  const doctors = await Doctor.find().lean();
  cache.set(KEY, doctors);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, data: doctors });
}));

router.patch('/:id', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del(KEY); // invalidate so the next GET is a MISS
  res.json({ success: true, data: doctor });
}));

module.exports = router;