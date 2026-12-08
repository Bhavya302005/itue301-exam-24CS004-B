const mongoose = require('mongoose');
const { randomInt } = require('crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const events = require('../events/appointmentEvents');
const validId = id => mongoose.isValidObjectId(id);
exports.book = async (req, res) => {
  const doctor = await Doctor.findById(req.body.doctorId);
  if (!doctor || !doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable' });
  const { timeSlot, visitType } = req.body;
  const date = req.appointmentDate;
  const clash = await Appointment.exists({ doctorId: doctor.id, date, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked' });
  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
  const appointmentNo = `MS${Date.now()}${randomInt(1000,10000)}`;
  let appointment;
  try { appointment = await Appointment.create({ appointmentNo, patientId: req.user.id, doctorId: doctor.id, date, timeSlot, visitType, fee }); }
  catch (error) { if (error.code === 11000) return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked' }); throw error; }
  res.status(201).json({ success: true, appointment });
  events.emit('appointment-booked', { appointmentNo, doctorName: doctor.name, date: date.toISOString().slice(0,10), timeSlot });
};
exports.mine = async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id }).sort({ date: -1 }).populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
};
exports.cancel = async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
  const appointment = await Appointment.findById(req.params.id).populate('doctorId', 'name specialization');
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (String(appointment.patientId) !== req.user.id) return res.status(403).json({ success: false, message: 'Not your appointment' });
  if (appointment.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  appointment.status = 'cancelled'; await appointment.save();
  res.json({ success: true, appointment });
};
exports.advance = async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  const order = ['booked','checked-in','in-consultation','completed'];
  const next = order[order.indexOf(appointment.status) + 1];
  if (!next || req.body.status !== next) return res.status(400).json({ success: false, message: 'Status must move to the next step only' });
  appointment.status = next; await appointment.save();
  res.json({ success: true, appointment });
};
