import 'dotenv/config';
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
import { createReviewCard } from '../src/services/review.js';

const TEST_DB = 'srs_english_test';

let pool;
let reviewCard;

before(async () => {
  const admin = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
    allowPublicKeyRetrieval: true,
  });
  await admin.query(`DROP DATABASE IF EXISTS ${TEST_DB}`);
  await admin.query(`CREATE DATABASE ${TEST_DB} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await admin.query(`USE ${TEST_DB}`);
  const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf-8');
  await admin.query(schema);
  await admin.end();

  pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: TEST_DB,
    timezone: 'Z',
    decimalNumbers: true,
    connectionLimit: 5,
    allowPublicKeyRetrieval: true,
  });

  reviewCard = createReviewCard(pool);
});

beforeEach(async () => {
  await pool.query('DELETE FROM reviews');
  await pool.query('DELETE FROM user_cards');
  await pool.query('DELETE FROM user_settings');
  await pool.query('DELETE FROM users');
  await pool.query('DELETE FROM cards');

  await pool.query(
    "INSERT INTO users (id, email, password_hash, created_at) VALUES (1, 'test@local', 'x', UTC_TIMESTAMP())"
  );
  await pool.query(
    "INSERT INTO cards (id, level, topic, front, back, example, created_at) VALUES (1, 'A1', 'greetings', 'Hello', 'Привет', 'Hello!', UTC_TIMESTAMP())"
  );
});

after(async () => {
  await pool.end();
});

test('new card: inserts into user_cards and reviews, applies SM-2', async () => {
  const now = new Date('2026-12-15T12:00:00.000Z');
  const result = await reviewCard(1, 1, 4, now);

  assert.equal(result.easeFactor, 2.5);
  assert.equal(result.repetitions, 1);
  assert.equal(result.intervalDays, 1);
  assert.equal(result.dueDate.toISOString(), '2026-12-16T12:00:00.000Z');

  const [[uc]] = await pool.query(
    'SELECT repetitions, interval_days, ease_factor FROM user_cards WHERE user_id=1 AND card_id=1'
  );
  assert.equal(uc.repetitions, 1);
  assert.equal(uc.interval_days, 1);
  assert.equal(uc.ease_factor, 2.5);

  const [[{ n }]] = await pool.query(
    'SELECT COUNT(*) AS n FROM reviews WHERE user_id=1 AND card_id=1'
  );
  assert.equal(n, 1);
});

test('existing card: UPDATE (not INSERT), second review → interval 6', async () => {
  const now = new Date('2026-12-15T12:00:00.000Z');
  await reviewCard(1, 1, 4, now);
  const result = await reviewCard(1, 1, 4, now);

  assert.equal(result.repetitions, 2);
  assert.equal(result.intervalDays, 6);

  const [[{ n: ucCount }]] = await pool.query(
    'SELECT COUNT(*) AS n FROM user_cards WHERE user_id=1 AND card_id=1'
  );
  assert.equal(ucCount, 1);

  const [[{ n: revCount }]] = await pool.query(
    'SELECT COUNT(*) AS n FROM reviews WHERE user_id=1 AND card_id=1'
  );
  assert.equal(revCount, 2);
});

test('invalid quality: throws INVALID_QUALITY, writes nothing', async () => {
  await assert.rejects(
    () => reviewCard(1, 1, 7),
    { code: 'INVALID_QUALITY' }
  );

  const [[{ n: ucCount }]] = await pool.query('SELECT COUNT(*) AS n FROM user_cards');
  assert.equal(ucCount, 0);
  const [[{ n: revCount }]] = await pool.query('SELECT COUNT(*) AS n FROM reviews');
  assert.equal(revCount, 0);
});

test('FK violation (card 999 does not exist): rolls back, no partial writes', async () => {
  await assert.rejects(
    () => reviewCard(1, 999, 4, new Date()),
    { code: 'ER_NO_REFERENCED_ROW_2' }
  );

  const [[{ n: ucCount }]] = await pool.query('SELECT COUNT(*) AS n FROM user_cards');
  assert.equal(ucCount, 0);
  const [[{ n: revCount }]] = await pool.query('SELECT COUNT(*) AS n FROM reviews');
  assert.equal(revCount, 0);
});