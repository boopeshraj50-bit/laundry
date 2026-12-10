const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customer: { type: String, required: true },
  service: { type: String, enum: ['Wash', 'Wash & Iron', 'Dry Clean', 'Iron'], required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  pickupDate: { type: String, default: '' },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Picked Up', 'Washing', 'Ready', 'Delivered'], default: 'Pending' },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

orderSchema.virtual('id').get(function () { return this._id.toString(); });
module.exports = mongoose.model('Order', orderSchema);
