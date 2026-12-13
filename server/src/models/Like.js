const mongoose = require('mongoose');

// Predstavlja "Stanje oznake sviđanja" za par (korisnik, objava).
// Postojanje zapisa = Označeno; odsutnost = Nije označeno.
const likeSchema = new mongoose.Schema({
  korisnik: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  objava: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
}, { timestamps: true });

likeSchema.index({ korisnik: 1, objava: 1 }, { unique: true });

module.exports = mongoose.model('Like', likeSchema);
