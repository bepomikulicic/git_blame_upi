const express = require('express');

const router = express.Router();

// E3 (Petar Frane): komentari i oznaka sviđanja. Ugovor ruta je u docs/API.md.
// TODO: POST /:id/comments, POST /:id/like, DELETE /:id/like (uz requireAuth).
router.use((req, res, next) => {
  if (/^\/[^/]+\/(comments|like)\/?$/.test(req.path)) {
    return res.status(501).json({ error: 'Nije implementirano (E3 - interakcije).' });
  }
  return next();
});

module.exports = router;
