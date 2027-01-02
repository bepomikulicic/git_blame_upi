const express = require('express');
const mongoose = require('mongoose');
const Club = require('../models/Club');
const Post = require('../models/Post');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Oblik kluba iz docs/API.md (isti kao klub unutar objave).
function toClubJSON(klub) {
  return { id: klub._id, naziv: klub.naziv };
}

// Vraća očišćeni naziv ili null ako je prazan.
function cleanNaziv(naziv) {
  if (typeof naziv !== 'string' || !naziv.trim()) return null;
  return naziv.trim();
}

// Vraća klub iz req.params.id ili null ako id nije valjan / klub ne postoji.
async function findClub(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Club.findById(id);
}

// Postoji li već klub s tim nazivom, bez obzira na velika i mala slova.
function nazivZauzet(naziv, osimId = null) {
  return Club.exists({ naziv, _id: { $ne: osimId } }).collation({ locale: 'hr', strength: 2 });
}

const jeZadani = (klub) => klub.naziv === Club.DEFAULT_CLUB_NAME;

// US7: prijavljeni student pregledava popis klubova.
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const klubovi = await Club.find().sort({ naziv: 1 });
    return res.status(200).json(klubovi.map(toClubJSON));
  } catch (err) {
    return next(err);
  }
});

// US8: samo admin dodaje klub (inače 401/403 preko requireAdmin).
router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const naziv = cleanNaziv(req.body.naziv);
    if (!naziv) {
      return res.status(400).json({ error: 'Naziv kluba je obavezan.' });
    }
    if (await nazivZauzet(naziv)) {
      return res.status(409).json({ error: 'Klub s tim nazivom već postoji.' });
    }

    const klub = await Club.create({ naziv });
    return res.status(201).json({ club: toClubJSON(klub) });
  } catch (err) {
    return next(err);
  }
});

// US8: samo admin preimenuje klub; zadani klub "Opće" se ne preimenuje.
router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const naziv = cleanNaziv(req.body.naziv);
    if (!naziv) {
      return res.status(400).json({ error: 'Naziv kluba je obavezan.' });
    }

    const klub = await findClub(req.params.id);
    if (!klub) {
      return res.status(404).json({ error: 'Klub ne postoji.' });
    }
    if (jeZadani(klub)) {
      return res.status(400).json({ error: `Zadani klub "${Club.DEFAULT_CLUB_NAME}" se ne može preimenovati.` });
    }
    if (await nazivZauzet(naziv, klub._id)) {
      return res.status(409).json({ error: 'Klub s tim nazivom već postoji.' });
    }

    klub.naziv = naziv;
    await klub.save();
    return res.status(200).json({ club: toClubJSON(klub) });
  } catch (err) {
    return next(err);
  }
});

// US8: samo admin briše klub; "Opće" i klub s objavama se ne mogu obrisati.
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const klub = await findClub(req.params.id);
    if (!klub) {
      return res.status(404).json({ error: 'Klub ne postoji.' });
    }
    if (jeZadani(klub)) {
      return res.status(400).json({ error: `Zadani klub "${Club.DEFAULT_CLUB_NAME}" se ne može obrisati.` });
    }
    if (await Post.exists({ klub: klub._id })) {
      return res.status(400).json({ error: 'Klub s objavama se ne može obrisati.' });
    }

    await klub.deleteOne();
    return res.status(200).json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
