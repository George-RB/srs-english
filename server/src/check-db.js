import 'dotenv/config';
import { pool } from './db.js';

try {
  const [rows] = await pool.query('SELECT 1 AS connection');
  const [[{ utc }]] = await pool.query(
    "SELECT DATE_FORMAT('2026-01-01 00:00:00', '%Y-%m-%dT%H:%i:%s.000Z') AS utc"
  );
  console.log('connection:', rows[0].connection);
  console.log('utc:', utc);
} catch (err) {
  console.error('DB check failed:', err);
  process.exitCode = 1;
} finally {
  await pool.end();
}