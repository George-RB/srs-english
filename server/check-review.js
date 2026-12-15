import 'dotenv/config';
import { pool } from './src/db.js';
import { reviewCard } from './src/services/review.js';

const userId = 1;
const now = new Date('2026-12-14T12:00:00.000Z');

try {
  // 1) Новая карточка, quality=4 (Хорошо)
  const r1 = await reviewCard(userId, 21, 4, now);
  console.log('1) new card 21, q=4:', r1);

  // 2) Та же карточка ещё раз, quality=4 (второй повтор → interval 6)
  const r2 = await reviewCard(userId, 21, 4, now);
  console.log('2) card 21 again, q=4:', r2);

  // 3) Провал на существующей карточке, quality=1 → reps=0, interval=1
  const r3 = await reviewCard(userId, 21, 1, now);
  console.log('3) card 21, q=1 (fail):', r3);

  // 4) Невалидная оценка → ошибка, ничего не пишется
  try {
    await reviewCard(userId, 21, 7, now);
    console.log('4) ERROR: should have thrown');
  } catch (e) {
    console.log('4) invalid quality threw:', e.code);
  }

  // Проверка состояния в БД
  const [[uc]] = await pool.query(
    'SELECT ease_factor, repetitions, interval_days, DATE_FORMAT(due_date, "%Y-%m-%dT%H:%i:%s.000Z") AS due FROM user_cards WHERE user_id=? AND card_id=21',
    [userId]
  );
  const [[{ n }]] = await pool.query(
    'SELECT COUNT(*) AS n FROM reviews WHERE user_id=? AND card_id=21',
    [userId]
  );
  console.log('DB user_cards[21]:', uc);
  console.log('DB reviews count for card 21:', n);
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  await pool.end();
}