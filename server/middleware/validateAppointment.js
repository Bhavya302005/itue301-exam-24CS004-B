const mongoose = require('mongoose');
const { slots } = require('../utils/slots');
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const day = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00.000Z`) : new Date(NaN);
  const today = new Date(); today.setUTCHours(0,0,0,0);
  if (!mongoose.isValidObjectId(doctorId) || Number.isNaN(day.getTime()) || day.toISOString().slice(0,10) !== date || day < today || !slots.includes(timeSlot) || !['in-person','video'].includes(visitType))
    return res.status(400).json({ success: false, message: 'Enter a valid doctor, future date, time slot and visit type' });
  req.appointmentDate = day;
  next();
};
