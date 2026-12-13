const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const {
  validateRegistration,
  validateLogin,
  normalizeEmail,
} = require('../validators/auth.validators');

const router = express.Router();

const SALT_ROUNDS = 10;
const DUPLICATE_KEY_ERROR = 11000;

// US1: neprijavljeni student otvara račun.
router.post('/register', async (req, res, next) => {
  try {
    const greska = validateRegistration(req.body);
    if (greska) {
      return res.status(400).json({ error: greska });
    }

    const email = normalizeEmail(req.body.email);
    if (await User.exists({ email })) {
      return res.status(409).json({ error: 'Korisnik s tim emailom već postoji.' });
    }

    const lozinkaHash = await bcrypt.hash(req.body.lozinka, SALT_ROUNDS);
    const user = await User.create({ ime: req.body.ime.trim(), email, lozinkaHash });

    return res.status(201).json({ user: user.toPublicJSON() });
  } catch (err) {
    if (err.code === DUPLICATE_KEY_ERROR) {
      return res.status(409).json({ error: 'Korisnik s tim emailom već postoji.' });
    }
    return next(err);
  }
});

// US2: student se prijavljuje; ista poruka za nepostojeći email i krivu lozinku.
router.post('/login', async (req, res, next) => {
  try {
    const greska = validateLogin(req.body);
    if (greska) {
      return res.status(400).json({ error: greska });
    }

    const user = await User.findOne({ email: normalizeEmail(req.body.email) });
    const lozinkaTocna = user && await bcrypt.compare(req.body.lozinka, user.lozinkaHash);
    if (!lozinkaTocna) {
      return res.status(401).json({ error: 'Pogrešan email ili lozinka.' });
    }

    req.session.userId = user._id.toString();
    req.session.uloga = user.uloga;

    return res.status(200).json({ user: user.toPublicJSON() });
  } catch (err) {
    return next(err);
  }
});

// US2: odjava briše sesiju, pa pristup više nije moguć.
router.post('/logout', requireAuth, (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    return res.status(200).json({ ok: true });
  });
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(401).json({ error: 'Niste prijavljeni.' });
    }
    return res.status(200).json({ user: user.toPublicJSON() });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
