require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { seedDatabase } = require('./seedData');

async function run() {
  const force = process.argv.includes('--force');
  await connectDB();
  const summary = await seedDatabase({ force });
  // eslint-disable-next-line no-console
  console.log(
    `[seed] Done. ${summary.categories} categories, ${summary.products} products, ${summary.coupons} coupons.`
  );
  summary.users.forEach((user) => {
    // eslint-disable-next-line no-console
    console.log(`[seed] ${user.role}: ${user.email} / ${user.password}`);
  });
  await mongoose.disconnect();
}

run().catch(async (error) => {
  // eslint-disable-next-line no-console
  console.error('[seed] Failed', error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
