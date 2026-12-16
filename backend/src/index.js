/**
 * @file backend/src/index.js
 * @description Server entrypoint connecting to MongoDB Atlas, auto-seeding initial data when empty, and starting HTTP server.
 */

import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { seedDatabase } from './seed/seed.js';

async function bootstrap() {
  const dbConnected = await connectDatabase();
  if (dbConnected) {
    const seedResult = await seedDatabase();
    console.log('[DB] Collections ready:', seedResult.counts);
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[Server] GAME DEALS API listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
