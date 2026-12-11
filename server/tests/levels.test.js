import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, isValidLevel } from '../src/core/levels.js';

test('LEVELS содержит ровно 6 уровней в порядке A1..C2', () => {
  assert.deepEqual(LEVELS, ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
});

test('LEVELS заморожен (нельзя изменить)', () => {
  assert.ok(Object.isFrozen(LEVELS));
});

test('isValidLevel: валидные и невалидные', () => {
  assert.equal(isValidLevel('A1'), true);
  assert.equal(isValidLevel('C2'), true);
  assert.equal(isValidLevel('D1'), false);
  assert.equal(isValidLevel('a1'), false);   // регистр важен
});