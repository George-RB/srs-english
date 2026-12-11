import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isMastered } from '../src/core/isMastered.js';

test('interval < 21 — не выучено', () => {
  assert.equal(isMastered(20), false);
});

test('interval = 21 — граница, выучено', () => {
  assert.equal(isMastered(21), true);
});

test('interval > 21 — выучено', () => {
  assert.equal(isMastered(38), true);
});