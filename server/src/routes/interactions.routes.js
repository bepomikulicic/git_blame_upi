const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { requireAuth } = require('../middleware/auth');
const { toCommentJSON } = require('../utils/posts.format');

const router = express.Router();

// US5: prijavljeni student komentira objavu.
router.post('/:id/comments', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id) || !(await Post.exists({ _id: id }))) {
      return res.status(404).json({ error: 'Objava ne postoji.' });
    }

    const tekst = req.body?.tekst;
    if (typeof tekst !== 'string' || !tekst.trim()) {
      return res.status(400).json({ error: 'Komentar ne smije biti prazan.' });
    }

    const komentar = await Comment.create({
      tekst,
      autor: req.session.userId,
      objava: id,
    });
    await komentar.populate('autor', 'ime');
    return res.status(201).json({ comment: toCommentJSON(komentar) });
  } catch (err) {
    return next(err);
  }
});

// TODO C2: označavanje i povlačenje oznake sviđanja.
router.all('/:id/like', (req, res) => {
  return res.status(501).json({ error: 'Nije implementirano (E3 - interakcije).' });
});

module.exports = router;
