const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  ime: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  lozinkaHash: { type: String, required: true },
  uloga: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  opis: { type: String, default: '' },
}, { timestamps: true });

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id,
    ime: this.ime,
    email: this.email,
    uloga: this.uloga,
    opis: this.opis,
  };
};

module.exports = mongoose.model('User', userSchema);
