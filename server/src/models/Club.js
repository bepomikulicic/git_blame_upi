const mongoose = require('mongoose');

const DEFAULT_CLUB_NAME = 'Opće';

const clubSchema = new mongoose.Schema({
  naziv: { type: String, required: true, unique: true, trim: true },
}, { timestamps: true });

clubSchema.statics.DEFAULT_CLUB_NAME = DEFAULT_CLUB_NAME;

module.exports = mongoose.model('Club', clubSchema);
