require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');
const { ensureSeed } = require('./src/seed/seedData');

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
    // eslint-disable-next-line no-console
    console.error('[startup] JWT_SECRET is missing or too short. Configure a strong secret in .env');
    process.exit(1);
  }

  await connectDB();

  if (String(process.env.AUTO_SEED).toLowerCase() !== 'false') {
    await ensureSeed();
  }

  const server = app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[api] Agniya Crackers API listening on http://localhost:${PORT}`);
    // eslint-disable-next-line no-console
    console.log(`[api] Ordering gate: LEGAL_ELIGIBILITY_VERIFIED=${process.env.LEGAL_ELIGIBILITY_VERIFIED}`);
  });

  const shutdown = (signal) => {
    // eslint-disable-next-line no-console
    console.log(`\n[api] ${signal} received. Closing server...`);
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('unhandledRejection', (reason) => {
  // eslint-disable-next-line no-console
  console.error('[api] Unhandled rejection', reason);
});

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('[api] Failed to start', error);
  process.exit(1);
});
