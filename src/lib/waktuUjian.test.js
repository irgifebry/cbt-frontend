import test from 'node:test';
import assert from 'node:assert/strict';
import { kurangiDetik } from './waktuUjian.js';

test('mengurangi sisa waktu satu detik', () => {
  assert.equal(kurangiDetik(10), 9);
  assert.equal(kurangiDetik(1), 0);
});

test('sisa waktu tidak menjadi negatif', () => {
  assert.equal(kurangiDetik(0), 0);
  assert.equal(kurangiDetik(-5), 0);
});

test('nilai sisa waktu tidak valid menjadi nol', () => {
  assert.equal(kurangiDetik(undefined), 0);
  assert.equal(kurangiDetik(null), 0);
  assert.equal(kurangiDetik(NaN), 0);
});
