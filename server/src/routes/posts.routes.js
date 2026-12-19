const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const Club = require('../models/Club');
const Like = require('../models/Like');
const Comment = require('../models/Comment');
const { requireAuth } = require('../middleware/auth');
const { validatePost } = require('../validators/posts.validators');
const { toPostJSON, toCommentJSON } = require('../utils/posts.format');



const router = express.Router();

const POPUNI = [
  {path: 'autor', select: 'ime'},
  {path: 'klub', select: 'naziv'},
];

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
    await post.populate(POPUNI);

    return res.status(201).json({ post: toPostJSON(post) });
  } catch (err) {
    return next(err);
  }
});

// Vraća Map: id objave -> broj oznaka sviđanja.
async function countLikes(ids) {
  const redci = await Like.aggregate([
    { $match: { objava: { $in: ids } } },
    { $group: { _id: '$objava', broj: { $sum: 1 } } },
  ]);
  return new Map(redci.map((r) => [String(r._id), r.broj]));
}

// US4 i US7: popis objava, najnovije prve, po želji samo jedan klub.
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.klub) {
      filter.klub = await resolveClubId(req.query.klub);
      if (!filter.klub) {
        return res.status(404).json({ error: 'Klub ne postoji.' });
      }
    }

    const objave = await Post.find(filter).sort({ vrijeme: -1 }).populate(POPUNI);
    const brojevi = await countLikes(objave.map((o) => o._id));

    return res.status(200).json(objave.map((o) => toPostJSON(o, brojevi.get(String(o._id)))));
  } catch (err) {
    return next(err);
  }
});

// US4: detalj objave s komentarima, od najstarijeg.
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = mongoose.isValidObjectId(id) && await Post.findById(id).populate(POPUNI);
    if (!post) {
      return res.status(404).json({ error: 'Objava ne postoji.' });
    }

    const komentari = await Comment.find({ objava: id })
      .sort({ vrijeme: 1 })
      .populate('autor', 'ime');
    const brojOznaka = await Like.countDocuments({ objava: id });

    return res.status(200).json({
      post: toPostJSON(post, brojOznaka),
      komentari: komentari.map(toCommentJSON),
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
