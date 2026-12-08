const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const [kind, token] = (req.headers.authorization || '').split(' ');
  if (kind !== 'Bearer' || !token) return res.status(401).json({ success: false, message: 'Authentication required' });
  try { const data = jwt.verify(token, process.env.JWT_SECRET); req.user = { id: data.id, role: data.role }; next(); }
  catch { res.status(401).json({ success: false, message: 'Invalid or expired token' }); }
};
