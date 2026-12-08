const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password || !phone || password.length < 8) return res.status(400).json({ success: false, message: 'Name, email, 10-digit phone and password of at least 8 characters are required' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), phone, role: 'patient' });
  res.status(201).json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
};
exports.login = async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase().trim() }).select('+password');
  if (!user || !await bcrypt.compare(String(req.body.password || ''), user.password)) return res.status(401).json({ success: false, message: 'Invalid email or password' });
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
};
