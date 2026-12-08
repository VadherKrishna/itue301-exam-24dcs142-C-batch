const mongoose = require('mongoose');
const { SLOTS } = require('../models/Appointment');

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const fail = (message) => res.status(400).json({ success: false, message });

  if (!mongoose.isValidObjectId(doctorId)) return fail('Invalid doctorId');

  const d = new Date(date);
  if (!date || isNaN(d.getTime())) return fail('Invalid date');
  d.setUTCHours(0, 0, 0, 0);               // store at midnight UTC
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (d < today) return fail('Date cannot be in the past');

  if (!SLOTS.includes(timeSlot)) return fail('Invalid time slot');
  if (visitType && !['in-person', 'video'].includes(visitType)) return fail('Invalid visit type');

  req.appointmentDate = d;                  // normalized date for the route
  next();
};