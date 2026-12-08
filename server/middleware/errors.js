exports.notFound = (req, res) => res.status(404).json({ success: false, message: 'Route not found' });
exports.errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(err.errors).map(e => e.message) });
  if (err.code === 11000) return res.status(409).json({ success: false, message: 'A unique value already exists' });
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid ID' });
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal server error' });
};
