import express from 'express';
import Category from '../models/Category.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// GET /api/categories
router.get('/', async (_req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load categories', error: err.message });
  }
});

// POST /api/categories (admin - create category)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, varieties = [] } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    const existing = await Category.findOne({
      name: { $regex: `^${name.trim()}$`, $options: 'i' },
    });
    if (existing) {
      return res.status(409).json({ message: 'Category already exists' });
    }
    const cleanVarieties = Array.isArray(varieties)
      ? varieties.map((v) => String(v).trim()).filter(Boolean)
      : [];
    const created = await Category.create({ name: name.trim(), varieties: cleanVarieties });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create category', error: err.message });
  }
});

// POST /api/categories/:id/varieties (admin - add variety to category)
router.post('/:id/varieties', protect, adminOnly, async (req, res) => {
  try {
    const { variety } = req.body;
    if (!variety || !variety.trim()) {
      return res.status(400).json({ message: 'Variety name is required' });
    }
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Category not found' });

    const trimmed = variety.trim();
    const exists = cat.varieties.some((v) => v.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      cat.varieties.push(trimmed);
      await cat.save();
    }
    res.json(cat);
  } catch (err) {
    res.status(400).json({ message: 'Failed to add variety', error: err.message });
  }
});

export default router;
