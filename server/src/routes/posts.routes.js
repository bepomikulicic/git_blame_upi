const express = require('express');

const router = express.Router();

// E2 (Bepo): objave i klubovi. Ugovor ruta je u docs/API.md.
// TODO: GET /, GET /:id, POST / (uz requireAuth iz ../middleware/auth).
router.use((req, res) => {
  res.status(501).json({ error: 'Nije implementirano (E2 - objave).' });
});

module.exports = router;
