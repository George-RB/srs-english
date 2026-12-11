import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateQuality } from '../src/core/validateQuality.js';

test('принимает целые 0..5', () => {
  for (const q of [0, 1, 2, 3, 4, 5]) {
    assert.equal(validateQuality(q), true, `q=${q} должен быть валиден`);
  }
});

test('отклоняет целые вне диапазона', () => {
  for (const q of [-1, 6, 100]) {
    assert.equal(validateQuality(q), false, `q=${q} должен быть отклонён`);
  }
});

test('отклоняет не-целые и не-числа', () => {
  for (const q of [2.5, 0.1, '4', null, undefined, NaN]) {
    assert.equal(validateQuality(q), false, `q=${JSON.stringify(q)} должен быть отклонён`);
  }
});