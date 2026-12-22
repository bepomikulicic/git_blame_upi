const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Like = require('../models/Like');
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

// US6: jedna oznaka sviđanja po korisniku i objavi.
async function changeLike(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id) || !(await Post.exists({ _id: id }))) {
      return res.status(404).json({ error: 'Objava ne postoji.' });
    }

    const oznaka = { korisnik: req.session.userId, objava: id };
    if (req.method === 'POST') {
      await Like.updateOne(oznaka, { $setOnInsert: oznaka }, { upsert: true });
    } else {
      await Like.deleteOne(oznaka);
    }

    const brojOznaka = await Like.countDocuments({ objava: id });
    return res.status(200).json({ brojOznaka });
  } catch (err) {
    return next(err);
  }
}

router.post('/:id/like', requireAuth, changeLike);
router.delete('/:id/like', requireAuth, changeLike);

module.exports = router;
