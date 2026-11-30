import mongoose from 'mongoose';

const bulkTierSchema = new mongoose.Schema(
  {
    minQty: { type: Number, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Necklaces',
        'Bracelets',
        'Earrings',
        'Anklets',
        'Rings',
        'Waist Chains',
        'Watches',
        'Festive Rakhi',
      ],
    },
    subcategory: { type: String, default: 'Everyday', trim: true },
    description: { type: String, required: true },
    retailPrice: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    wholesalePrice: { type: Number, required: true, min: 0 },
    wholesaleMoq: { type: Number, default: 3, min: 1 },
    bulkTiers: { type: [bulkTierSchema], default: [] },
    images: { type: [String], required: true },
    material: { type: String, default: '316L Stainless Steel' },
    plating: { type: String, default: '18K PVD Gold Plated' },
    isAntiTarnish: { type: Boolean, default: true },
    isWaterproof: { type: Boolean, default: true },
    badge: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    stock: { type: Number, default: 120, min: 0 },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    numReviews: { type: Number, default: 24, min: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', category: 'text', subcategory: 'text' });

export default mongoose.model('Product', productSchema);
