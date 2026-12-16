import 'dotenv/config';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import Category from './models/Category.js';
import { seedProducts } from './data/seedProducts.js';

export const DEFAULT_CATEGORIES = [
  {
    name: 'Hair Accessories',
    varieties: ['Tulip Bow', 'Hair Vines', 'Korean Tips', 'Tulip Band', 'Korean Clips'],
  },
  {
    name: 'Watch',
    varieties: ['Traditional Wear', 'Occasional Wear'],
  },
  {
    name: 'Earrings',
    varieties: [
      'Western Earrings',
      'Studs',
      'Ball Back Studs',
      'Ear Climbers',
      'Hoop Earrings',
      'Ear Cuff',
      'Non Piercing Studs',
    ],
  },
  {
    name: 'Necklaces',
    varieties: ['Pendant', 'Western Chain', 'Charm Necklace', 'Double Layer Chain'],
  },
  {
    name: 'Bracelets',
    varieties: ['Kada', 'Hand Cuff', 'Charm Bracelet'],
  },
  {
    name: 'Anklets',
    varieties: [],
  },
  {
    name: 'Men Accessories',
    varieties: ['Studs', 'Hoop'],
  },
  {
    name: 'Phone Charms',
    varieties: [],
  },
];

export async function ensureSeedData() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(seedProducts);
    console.log(`Seeded ${seedProducts.length} Divik Tales products into MongoDB.`);
  }

  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log(`Seeded ${DEFAULT_CATEGORIES.length} Divik Tales categories into MongoDB.`);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  connectDB()
    .then(async () => {
      await Product.deleteMany({});
      await Product.insertMany(seedProducts);
      await Category.deleteMany({});
      await Category.insertMany(DEFAULT_CATEGORIES);
      console.log('Database re-seeded cleanly.');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
