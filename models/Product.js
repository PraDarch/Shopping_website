import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  oldPrice: Number,
  rating: Number,
  reviews: Number,
  emoji: String,
  color: String,
  badge: String,
  description: String
}, { timestamps: true });

export default mongoose.model('Product', schema);
