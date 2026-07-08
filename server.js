import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import { products } from './src/data/products.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((error) => console.warn('MongoDB unavailable; using local seed data:', error.message));
}

app.get('/api/products', async (_req, res) => {
  try {
    const data = mongoose.connection.readyState === 1 ? await Product.find() : products;
    res.json(data.length ? data : products);
  } catch { res.json(products); }
});

app.post('/api/products/seed', async (_req, res) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Connect MongoDB first.' });
  await Product.deleteMany({});
  res.status(201).json(await Product.insertMany(products));
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.listen(process.env.PORT || 5000, () => console.log(`NOVA API running on port ${process.env.PORT || 5000}`));
