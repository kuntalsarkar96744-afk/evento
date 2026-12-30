const User = require('../modules/model');
const { verifyToken } = require('../utils/crypto');

function extractToken(req) {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    const payload = verifyToken(token);
    if (!payload || !payload.sub) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Session expired or user no longer exists.' });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    const payload = verifyToken(token);
    if (payload && payload.sub) {
      const user = await User.findById(payload.sub);
      if (user) req.user = user;
    }
    return next();
  } catch {
    return next();
  }
}

module.exports = {
  requireAuth,
  optionalAuth,
};
