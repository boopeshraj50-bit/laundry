const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
  normalizedName: { type: String, required: true, unique: true, trim: true, lowercase: true, select: false },
  price: { type: Number, required: true, min: 0.01 },
  description: { type: String, default: '', trim: true, maxlength: 500 },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

serviceSchema.virtual('id').get(function () { return this._id.toString(); });

module.exports = mongoose.model('Service', serviceSchema);
