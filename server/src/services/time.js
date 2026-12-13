/**
 * Границы «дня пользователя» в заданном часовом поясе, в UTC.
 *
 * Контракт: [start, end) — start включительно, end исключительно.
 * end = момент начала следующего дня.
 *
 * Проект зафиксирован на Europe/Minsk (UTC+3, без перехода на летнее время),
 * поэтому смещение константно — без Intl и библиотек.
 * Для поясов с DST понадобился бы Intl или tz-библиотека (вне скоупа).
 *
 * @param {Date} now — момент, для которого ищем границы дня
 * @param {string} [tz='Europe/Minsk']
 * @returns {{ start: Date, end: Date }}
 */
const TZ_OFFSET_MS = {
  'Europe/Minsk': 3 * 60 * 60 * 1000, // UTC+3, без DST
};

export function getDayBounds(now, tz = 'Europe/Minsk') {
  const offset = TZ_OFFSET_MS[tz];
  if (offset === undefined) {
    throw new Error(`Unknown timezone: ${tz}`);
  }

  // Сдвигаем момент на смещение, чтобы «увидеть» локальное время в UTC-полях.
  // Дальше берём UTC-полночь этого локального дня и вычитаем смещение обратно.
  const shifted = new Date(now.getTime() + offset);
  const startMs =
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate()
    ) - offset;
  const endMs = startMs + 24 * 60 * 60 * 1000;

  return { start: new Date(startMs), end: new Date(endMs) };
}