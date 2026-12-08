const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../utils/asyncHandler');
const calcFee = require('../utils/calcFee');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();
const ORDER = ['booked', 'checked-in', 'in-consultation', 'completed'];

// BOOK
router.post('/', authGuard, authorize('patient'), validateAppointment,
  asyncHandler(async (req, res) => {
    const { doctorId, timeSlot, visitType = 'in-person' } = req.body; // fee from client is ignored
    const date = req.appointmentDate;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });
    }

    const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
    if (clash) {
      return res.status(409).json({ success: false, message: 'This slot is already booked for the doctor' });
    }

    const appointment = await Appointment.create({
      appointmentNo: 'MS' + Date.now() + Math.floor(100 + Math.random() * 900),
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee: calcFee(doctor.consultationFee, visitType)
    });

    // fire-and-forget: NOT awaited, so the response is not delayed
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date.toISOString().slice(0, 10),
      timeSlot: appointment.timeSlot
    });

    res.status(201).json({ success: true, data: appointment });
  })
);

// MY APPOINTMENTS
router.get('/my', authGuard, authorize('patient'), asyncHandler(async (req, res) => {
  const list = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
  res.json({ success: true, data: list });
}));

// CANCEL (owner only)
router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (appt.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can cancel only your own appointment' });
  }
  if (appt.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  }
  appt.status = 'cancelled';
  await appt.save();
  await appt.populate('doctorId', 'name specialization');
  res.json({ success: true, data: appt });
}));

// STATUS (doctor, forward only)
router.patch('/:id/status', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });

  const { status } = req.body;
  const current = ORDER.indexOf(appt.status);
  const next = ORDER.indexOf(status);
  if (current === -1 || next !== current + 1) {
    return res.status(400).json({
      success: false,
      message: `Invalid move. Next allowed status after '${appt.status}' is '${ORDER[current + 1] || 'none'}'`
    });
  }
  appt.status = status;
  await appt.save();
  res.json({ success: true, data: appt });
}));

module.exports = router;