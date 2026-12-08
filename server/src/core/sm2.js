/**
 * SM-2: следующее состояние карточки после оценки.
 *
 * Чистая функция: не знает про даты, БД и часы.
 * dueDate вычисляется вызывающим кодом (services/reviewCard).
 *
 * @param {{ easeFactor: number, repetitions: number, intervalDays: number }} state
 * @param {number} quality — целое 0..5 (валидируется отдельно в validateQuality)
 * @returns {{ easeFactor: number, repetitions: number, intervalDays: number }}
 */
export function calculateNextReview(state, quality) {
  const { easeFactor, repetitions, intervalDays } = state;

  let nextReps;
  let nextInterval;

  if (quality < 3) {
    // провал: сброс повторов, интервал — завтра
    nextReps = 0;
    nextInterval = 1;
  } else {
    // интервал считается по СТАРОМУ EF, до его обновления
    if (repetitions === 0) {
      nextInterval = 1;
    } else if (repetitions === 1) {
      nextInterval = 6;
    } else {
      nextInterval = Math.round(intervalDays * easeFactor);
    }
    nextReps = repetitions + 1;
  }

  // EF обновляется всегда, независимо от исхода
  const delta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
  const nextEF = Math.max(1.3, Math.round((easeFactor + delta) * 100) / 100);

  return {
    easeFactor: nextEF,
    repetitions: nextReps,
    intervalDays: nextInterval,
  };
}

/**
 * Алгоритм SM-2 (SuperMemo 2).
 * Огромный респект Петру Возняку (Piotr Woźniak, 1987) за то,
 * что посчитал эту формулу за нас и спас наши мозги.
 */
