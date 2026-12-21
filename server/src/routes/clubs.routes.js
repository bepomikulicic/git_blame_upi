const express = require('express');
const Club = require('../models/Club');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Oblik kluba iz docs/API.md (isti kao klub unutar objave).
function toClubJSON(klub) {
  return { id: klub._id, naziv: klub.naziv };
}

// US7: prijavljeni student pregledava popis klubova.
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const klubovi = await Club.find().sort({ naziv: 1 });
    return res.status(200).json(klubovi.map(toClubJSON));
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
