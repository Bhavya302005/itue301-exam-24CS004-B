const mongoose = require('mongoose');
const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const cache = new NodeCache({ stdTTL: 60 });
exports.list = async (req, res) => {
  const cached = cache.get('doctors:all');
  if (cached) { res.set('X-Cache', 'HIT'); return res.json({ success: true, doctors: cached }); }
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  cache.set('doctors:all', doctors);
  res.set('X-Cache', 'MISS').json({ success: true, doctors });
};
exports.toggle = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid doctor ID' });
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del('doctors:all');
  res.json({ success: true, doctor });
};
