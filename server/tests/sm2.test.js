import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNextReview } from '../src/core/sm2.js';

// 7 векторов из спецификации SM-2 (пакет проекта)
const vectors = [
  { name: '#1 fresh, q=4',                state: { easeFactor: 2.50, repetitions: 0, intervalDays: 0  }, quality: 4, expected: { easeFactor: 2.50, repetitions: 1, intervalDays: 1  } },
  { name: '#2 second rep, q=4',           state: { easeFactor: 2.50, repetitions: 1, intervalDays: 1  }, quality: 4, expected: { easeFactor: 2.50, repetitions: 2, intervalDays: 6  } },
  { name: '#3 third rep, q=4',            state: { easeFactor: 2.50, repetitions: 2, intervalDays: 6  }, quality: 4, expected: { easeFactor: 2.50, repetitions: 3, intervalDays: 15 } },
  { name: '#4 fourth rep, q=4',           state: { easeFactor: 2.50, repetitions: 3, intervalDays: 15 }, quality: 4, expected: { easeFactor: 2.50, repetitions: 4, intervalDays: 38 } },
  { name: '#5 fail q=1 resets reps',      state: { easeFactor: 2.50, repetitions: 3, intervalDays: 15 }, quality: 1, expected: { easeFactor: 1.96, repetitions: 0, intervalDays: 1  } },
  { name: '#6 q=5 bumps EF to 2.80',      state: { easeFactor: 2.70, repetitions: 2, intervalDays: 6  }, quality: 5, expected: { easeFactor: 2.80, repetitions: 3, intervalDays: 16 } },
  { name: '#7 EF floor 1.3 at q=3',       state: { easeFactor: 1.30, repetitions: 2, intervalDays: 6  }, quality: 3, expected: { easeFactor: 1.30, repetitions: 3, intervalDays: 8  } },
];

for (const v of vectors) {
  test(`SM-2 ${v.name}`, () => {
    assert.deepEqual(calculateNextReview(v.state, v.quality), v.expected);
  });
}