import 'dotenv/config';
import { pool } from './src/db.js';
import { getTodayCards } from './src/services/cards.js';

const userId = 1; // ← подставь id из шага 1, если он не 1

try {
  const { due, new: fresh } = await getTodayCards(userId, new Date());
  console.log('due count:', due.length);
  console.log('new count:', fresh.length);
  console.log('new sample:', fresh.slice(0, 3).map(c => `${c.id}: ${c.front}`));
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  await pool.end();
}