import express from 'express';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// GET /api/reviews?productId=...
router.get('/', async (req, res) => {
  try {
    const query = req.query.productId ? { product: req.query.productId } : {};
    const reviews = await Review.find(query).sort({ createdAt: -1 }).limit(100);
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load reviews', error: err.message });
  }
});

// POST /api/reviews
router.post('/', async (req, res) => {
  try {
    const { productId, customerName, rating, comment } = req.body;
    if (!productId || !customerName || !rating || !comment) {
      return res.status(400).json({ message: 'Name, rating, and review comment are required' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const review = await Review.create({
      product: product._id,
      productName: product.name,
      customerName: customerName.trim(),
      rating: Number(rating),
      comment: comment.trim(),
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit review', error: err.message });
  }
});

// DELETE /api/reviews/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Review not found' });
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete review', error: err.message });
  }
});

export default router;
