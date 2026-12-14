import { pool } from '../db.js';
import { getDayBounds } from './time.js';

const DEFAULT_LEVEL = 'A1';
const DEFAULT_NEW_LIMIT = 10;

/**
 * Карточки «на сегодня» для пользователя: { due, new }.
 * Только чтение — ничего не пишет в БД.
 *
 * due  — из user_cards, due_date < конец сегодняшнего дня (Minsk).
 * new  — из cards выбранного уровня, которых ещё нет в user_cards,
 *        лимит = new_cards_per_day - уже введённые сегодня (по introduced_at).
 *
 * @param {number} userId
 * @param {Date} [now=new Date()] — для тестов; по умолчанию текущий момент
 * @returns {Promise<{ due: object[], new: object[] }>}
 */
export async function getTodayCards(userId, now = new Date()) {
  const { start, end } = getDayBounds(now);

  // Настройки пользователя; если строки нет — дефолты из схемы.
  const [settingsRows] = await pool.query(
    'SELECT current_level, new_cards_per_day FROM user_settings WHERE user_id = ?',
    [userId]
  );
  const level = settingsRows[0]?.current_level ?? DEFAULT_LEVEL;
  const newLimit = settingsRows[0]?.new_cards_per_day ?? DEFAULT_NEW_LIMIT;

  // Сколько новых уже введено сегодня (по introduced_at в границах дня).
  const [[{ introducedToday }]] = await pool.query(
    `SELECT COUNT(*) AS introducedToday
       FROM user_cards
      WHERE user_id = ? AND introduced_at >= ? AND introduced_at < ?`,
    [userId, start, end]
  );

  const remainingNew = Math.max(0, newLimit - introducedToday);

  // due: всё, что должно быть повторено к концу сегодняшнего дня.
  const [due] = await pool.query(
    `SELECT c.id, c.level, c.topic, c.front, c.back, c.example,
            uc.ease_factor, uc.interval_days, uc.repetitions, uc.due_date
       FROM user_cards uc
       JOIN cards c ON c.id = uc.card_id
      WHERE uc.user_id = ? AND uc.due_date < ?
      ORDER BY uc.due_date ASC`,
    [userId, end]
  );

  // new: карточки уровня, которых нет в user_cards, до лимита.
  const [newCards] = await pool.query(
    `SELECT c.id, c.level, c.topic, c.front, c.back, c.example
       FROM cards c
       LEFT JOIN user_cards uc ON uc.card_id = c.id AND uc.user_id = ?
      WHERE c.level = ? AND uc.card_id IS NULL
      ORDER BY c.id ASC
      LIMIT ?`,
    [userId, level, remainingNew]
  );

  return { due, new: newCards };
}