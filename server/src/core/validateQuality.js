/**
 * Валидация оценки: целое 0..5.
 * Отклоняет: 6, -1, 2.5, "4", null, undefined.
 *
 * @param {unknown} quality
 * @returns {boolean}
 */
export function validateQuality(quality) {
  return Number.isInteger(quality) && quality >= 0 && quality <= 5;
}