const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  tekst: { type: String, required: true, trim: true },
  slika: { type: String, default: null },
  autor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  klub: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  vrijeme: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);
