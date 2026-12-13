function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Niste prijavljeni.' });
  }
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Niste prijavljeni.' });
  }
  if (req.session.uloga !== 'ADMIN') {
    return res.status(403).json({ error: 'Nemate ovlasti za ovu akciju.' });
  }
  return next();
}

module.exports = { requireAuth, requireAdmin };
