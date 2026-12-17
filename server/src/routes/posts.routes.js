const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const Club = require('../models/Club');
const { requireAuth } = require('../middleware/auth');
const { validatePost } = require('../validators/posts.validators');
const { toPostJSON } = require('../utils/posts.format');

const router = express.Router();

// US7: zadani klub se stvara ako još ne postoji.
async function defaultClubId() {
  const naziv = Club.DEFAULT_CLUB_NAME;
  const klub = await Club.findOneAndUpdate(
    { naziv },
    { $setOnInsert: { naziv } },
    { upsert: true, new: true },
  );
  return klub._id;
}

// Vraća id kluba za objavu ili null ako zadani klub ne postoji.
async function resolveClubId(klub) {
  if (!klub) return defaultClubId();
  if (!mongoose.isValidObjectId(klub)) return null;
  const postoji = await Club.exists({ _id: klub });
  return postoji ? klub : null;
}

// US3: prijavljeni student piše objavu.
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const greska = validatePost(req.body);
    if (greska) {
      return res.status(400).json({ error: greska });
    }

    const klub = await resolveClubId(req.body.klub);
    if (!klub) {
      return res.status(404).json({ error: 'Klub ne postoji.' });
    }

    const post = await Post.create({
      tekst: req.body.tekst,
      slika: req.body.slika || null,
      autor: req.session.userId,
      klub,
    });
    await post.populate([
      { path: 'autor', select: 'ime' },
      { path: 'klub', select: 'naziv' },
    ]);

    return res.status(201).json({ post: toPostJSON(post) });
  } catch (err) {
    return next(err);
  }
});

// TODO: GET / i GET /:id (sljedeći PR).
router.use((req, res) => {
  res.status(501).json({ error: 'Nije implementirano (E2 - objave).' });
});

module.exports = router;
