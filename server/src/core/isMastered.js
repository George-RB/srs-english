/**
 * «Выучено» по правилу проекта: interval_days >= 21.
 * Это НЕ часть SM-2, а моё определение порога.
 *
 * @param {number} intervalDays
 * @returns {boolean}
 */
export function isMastered(intervalDays) {
  return intervalDays >= 21;
}