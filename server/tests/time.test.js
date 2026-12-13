import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDayBounds } from '../src/services/time.js';

// Minsk = UTC+3 без DST.
// Полночь 1 января в Minsk = 2025-12-31T21:00:00.000Z.

test('полдень UTC 1 января → границы 1 января по Minsk', () => {
  const now = new Date('2026-01-01T12:00:00.000Z');
  const { start, end } = getDayBounds(now);
  assert.equal(start.toISOString(), '2025-12-31T21:00:00.000Z');
  assert.equal(end.toISOString(),   '2026-01-01T21:00:00.000Z');
});

test('ровно полночь в Minsk (21:00Z предыдущего дня) → границы нового дня', () => {
  // 2025-12-31T21:00:00Z — это уже 1 января 00:00 в Minsk.
  const now = new Date('2025-12-31T21:00:00.000Z');
  const { start, end } = getDayBounds(now);
  assert.equal(start.toISOString(), '2025-12-31T21:00:00.000Z');
  assert.equal(end.toISOString(),   '2026-01-01T21:00:00.000Z');
});

test('23:59:59 по Minsk (20:59:59Z) → ещё тот же день', () => {
  const now = new Date('2026-01-01T20:59:59.000Z');
  const { start, end } = getDayBounds(now);
  assert.equal(start.toISOString(), '2025-12-31T21:00:00.000Z');
  assert.equal(end.toISOString(),   '2026-01-01T21:00:00.000Z');
});

test('полночь следующего дня в Minsk (21:00Z) → границы следующего дня, unknown tz → throw', () => {
  const now = new Date('2026-01-01T21:00:00.000Z');
  const { start, end } = getDayBounds(now);
  assert.equal(start.toISOString(), '2026-01-01T21:00:00.000Z');
  assert.equal(end.toISOString(),   '2026-01-02T21:00:00.000Z');

  assert.throws(() => getDayBounds(now, 'Europe/Atlantis'), /Unknown timezone/);
});