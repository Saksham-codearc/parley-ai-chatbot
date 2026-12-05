const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const store = require('../config/store');

async function auth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET);
    const user = await store.findUserById(payload.id);
    if (!user) return res.status(401).json({ message: 'Session is no longer valid.' });
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}

function admin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  return next();
}

module.exports = { auth, admin };
