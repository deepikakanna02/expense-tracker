import dotenv from 'dotenv';
dotenv.config({ quiet: true });

import app from './app';
import { initDb } from './config/schema';
import { getJwtSecret } from './middleware/authMiddleware';

const PORT = Number(process.env.PORT) || 3000;

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

async function main() {
  getJwtSecret(); // fail fast with a clear message if it is missing
  await initDb();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
