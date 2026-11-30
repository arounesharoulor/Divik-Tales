import 'dotenv/config';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import { seedProducts } from './data/seedProducts.js';

export async function ensureSeedData() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(seedProducts);
    console.log(`Seeded ${seedProducts.length} Divik Tales products into MongoDB.`);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  connectDB()
    .then(async () => {
      await Product.deleteMany({});
      await Product.insertMany(seedProducts);
      console.log('Database re-seeded cleanly.');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
