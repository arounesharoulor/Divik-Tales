import express from 'express';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const {
      category,
      subcategory,
      search,
      minPrice,
      maxPrice,
      featured,
      bestseller,
      sort = 'featured',
      limit = 50,
      page = 1,
    } = req.query;

    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }
    if (subcategory) {
      query.subcategory = { $regex: subcategory, $options: 'i' };
    }
    if (featured === 'true') {
      query.featured = true;
    }
    if (bestseller === 'true') {
      query.bestseller = true;
    }
    if (minPrice || maxPrice) {
      query.retailPrice = {};
      if (minPrice) query.retailPrice.$gte = Number(minPrice);
      if (maxPrice) query.retailPrice.$lte = Number(maxPrice);
    }
    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { name: { $regex: term, $options: 'i' } },
        { category: { $regex: term, $options: 'i' } },
        { subcategory: { $regex: term, $options: 'i' } },
        { sku: { $regex: term, $options: 'i' } },
      ];
    }

    const sortMap = {
      featured: { featured: -1, bestseller: -1, createdAt: -1 },
      newest: { createdAt: -1 },
      'price-asc': { retailPrice: 1 },
      'price-desc': { retailPrice: -1 },
      rating: { rating: -1 },
    };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sortMap[sort] || sortMap.featured)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load products', error: err.message });
  }
});

// GET /api/products/categories/summary
router.get('/categories/summary', async (_req, res) => {
  try {
    const summary = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          minRetailPrice: { $min: '$retailPrice' },
          minWholesalePrice: { $min: '$wholesalePrice' },
          sampleImage: { $first: { $arrayElemAt: ['$images', 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load categories', error: err.message });
  }
});

// GET /api/products/:slug
router.get('/:slug', async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    }).limit(4);

    res.json({ product, related });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load product', error: err.message });
  }
});

// POST /api/products (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: 'Invalid product data', error: err.message });
  }
});

// PATCH /api/products/:id (admin)
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const updates = {};
    if (req.body.retailPrice !== undefined) updates.retailPrice = Number(req.body.retailPrice);
    if (req.body.mrp !== undefined) updates.mrp = Number(req.body.mrp);
    if (req.body.stock !== undefined) updates.stock = Number(req.body.stock);
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.badge !== undefined) updates.badge = req.body.badge;
    if (req.body.description !== undefined) updates.description = req.body.description;
    const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updated) return res.status(404).json({ message: 'Product not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update product', error: err.message });
  }
});

// DELETE /api/products/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete product', error: err.message });
  }
});

export default router;
