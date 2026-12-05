import test from 'node:test';
import assert from 'node:assert/strict';
import { peranDiizinkan } from './otorisasiCbt.js';

test('peserta tidak diizinkan pada daftar peran instruktur', () => {
  assert.equal(peranDiizinkan('peserta', ['instruktur']), false);
});

test('instruktur diizinkan pada daftar peran instruktur', () => {
  assert.equal(peranDiizinkan('instruktur', ['instruktur']), true);
});

test('peran kosong tidak diizinkan', () => {
  assert.equal(peranDiizinkan(null, ['peserta']), false);
});

test('peran bukan string tidak diizinkan walaupun nilainya ada di daftar', () => {
  assert.equal(peranDiizinkan(123, [123]), false);
  assert.equal(peranDiizinkan(undefined, [undefined]), false);
});
