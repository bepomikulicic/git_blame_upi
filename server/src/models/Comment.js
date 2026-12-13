const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  tekst: { type: String, required: true, trim: true },
  autor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  objava: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  vrijeme: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);
