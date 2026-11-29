import test from 'node:test';
import assert from 'node:assert/strict';
import {
  tampilkanTombolKumpulkan,
  statusNavigasiSoal,
  labelStatusNavigasi,
  kelasStatusNavigasi,
} from './navigasiSoal.js';

test('tombol kumpulkan muncul hanya pada soal terakhir', () => {
  assert.equal(tampilkanTombolKumpulkan(0, 3), false);
  assert.equal(tampilkanTombolKumpulkan(1, 3), false);
  assert.equal(tampilkanTombolKumpulkan(2, 3), true);
});

test('tombol kumpulkan tidak muncul untuk ujian tanpa soal', () => {
  assert.equal(tampilkanTombolKumpulkan(0, 0), false);
});

test('indeks di luar rentang tidak menampilkan tombol kumpulkan', () => {
  assert.equal(tampilkanTombolKumpulkan(-1, 3), false);
  assert.equal(tampilkanTombolKumpulkan(3, 3), false);
  assert.equal(tampilkanTombolKumpulkan(1.5, 3), false);
  assert.equal(tampilkanTombolKumpulkan(2, '3'), false);
});

test('status nomor aktif mengalahkan status jawaban', () => {
  assert.equal(statusNavigasiSoal(1, 1, 'A'), 'aktif');
  assert.equal(statusNavigasiSoal(1, 1, null), 'aktif');
});

test('status nomor lain mengikuti keberadaan jawaban', () => {
  assert.equal(statusNavigasiSoal(0, 1, 'A'), 'terisi');
  assert.equal(statusNavigasiSoal(2, 1, null), 'belum');
  assert.equal(statusNavigasiSoal(2, 1, undefined), 'belum');
});

test('label status dipakai untuk legenda dan nama tombol', () => {
  assert.equal(labelStatusNavigasi('aktif'), 'Sedang dikerjakan');
  assert.equal(labelStatusNavigasi('terisi'), 'Sudah dijawab');
  assert.equal(labelStatusNavigasi('belum'), 'Belum dijawab');
});

test('kelas status memakai tiga treatment yang berbeda', () => {
  assert.match(kelasStatusNavigasi('aktif'), /bg-\[#167A61\] text-white/);
  assert.match(kelasStatusNavigasi('terisi'), /bg-\[#167A61\]\/10 text-\[#167A61\]/);
  assert.match(kelasStatusNavigasi('belum'), /border-amber-300 bg-amber-50 text-amber-800/);
});
