import { pool as defaultPool } from '../db.js';
import { calculateNextReview } from '../core/sm2.js';
import { validateQuality } from '../core/validateQuality.js';

const DEFAULT_STATE = { easeFactor: 2.50, repetitions: 0, intervalDays: 0 };
const DAY_MS = 24 * 60 * 60 * 1000;

export function createReviewCard(pool) {
  return async function reviewCard(userId, cardId, quality, now = new Date()) {
    if (!validateQuality(quality)) {
      const err = new Error('quality must be an integer 0..5');
      err.code = 'INVALID_QUALITY';
      throw err;
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [rows] = await conn.query(
        `SELECT ease_factor, repetitions, interval_days
           FROM user_cards
          WHERE user_id = ? AND card_id = ?
          FOR UPDATE`,
        [userId, cardId]
      );

      const isNew = rows.length === 0;
      const state = isNew
        ? DEFAULT_STATE
        : {
            easeFactor: rows[0].ease_factor,
            repetitions: rows[0].repetitions,
            intervalDays: rows[0].interval_days,
          };

      const next = calculateNextReview(state, quality);
      const dueDate = new Date(now.getTime() + next.intervalDays * DAY_MS);

      if (isNew) {
        await conn.query(
          `INSERT INTO user_cards
             (user_id, card_id, ease_factor, interval_days, repetitions,
              due_date, introduced_at, last_reviewed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [userId, cardId, next.easeFactor, next.intervalDays, next.repetitions,
           dueDate, now, now]
        );
      } else {
        await conn.query(
          `UPDATE user_cards
              SET ease_factor = ?, interval_days = ?, repetitions = ?,
                  due_date = ?, last_reviewed_at = ?
            WHERE user_id = ? AND card_id = ?`,
          [next.easeFactor, next.intervalDays, next.repetitions,
           dueDate, now, userId, cardId]
        );
      }

      await conn.query(
        `INSERT INTO reviews (user_id, card_id, quality, interval_after, reviewed_at)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, cardId, quality, next.intervalDays, now]
      );

      await conn.commit();
      return { ...next, dueDate };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  };
}

// Prod: та же сигнатура, что была — старые импорты работают.
export const reviewCard = createReviewCard(defaultPool);