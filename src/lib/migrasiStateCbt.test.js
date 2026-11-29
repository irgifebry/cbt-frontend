import test from 'node:test';
import assert from 'node:assert/strict';
import { migrasiStateCbt } from './migrasiStateCbt.js';

const soalBaru = Array.from({ length: 10 }, (_, indeks) => ({
  id: `soal-${indeks + 1}`,
  nomor: indeks + 1,
  tipe: 'pilihan_tunggal',
  pertanyaan: `Pertanyaan ${indeks + 1}`,
  opsi: [],
  jawabanTersimpan: null,
  kunci: `kunci-${indeks + 1}`,
}));

const stateLama = () => ({
  attempts: [
    {
      id: 'attempt-1',
      soal: [
        { id: 'soal-1', nomor: 1, jawabanTersimpan: 'A' },
        { id: 'soal-2', nomor: 2, jawabanTersimpan: null },
        { id: 'soal-3', nomor: 3, jawabanTersimpan: 'Esai lama' },
      ],
    },
  ],
  proctorEvents: [{ tipe: 'window_blur', waktu: '2026-11-28T10:00:00.000Z' }],
  asesmen: [{ id: 'asesmen-1', soal: [] }],
  nomorAsesmenBerikutnya: 3,
});

test('state lama dengan tiga soal dimigrasikan ke sepuluh soal', () => {
  const hasil = migrasiStateCbt(stateLama(), soalBaru);

  assert.equal(hasil.attempts[0].soal.length, 10);
  assert.deepEqual(hasil.attempts[0].soal.map((soal) => soal.nomor), Array.from({ length: 10 }, (_, i) => i + 1));
});

test('jawaban lama tetap terbaca setelah migrasi', () => {
  const hasil = migrasiStateCbt(stateLama(), soalBaru);

  assert.equal(hasil.attempts[0].soal[0].jawabanTersimpan, 'A');
  assert.equal(hasil.attempts[0].soal[2].jawabanTersimpan, 'Esai lama');
  assert.equal(hasil.attempts[0].soal[4].jawabanTersimpan, null);
});

test('data lain tidak berubah dan tidak berbagi referensi', () => {
  const lama = stateLama();
  const hasil = migrasiStateCbt(lama, soalBaru);

  assert.deepEqual(hasil.proctorEvents, lama.proctorEvents);
  assert.deepEqual(hasil.asesmen, lama.asesmen);
  assert.equal(hasil.nomorAsesmenBerikutnya, 3);
  assert.notStrictEqual(hasil.attempts[0].soal, lama.attempts[0].soal);
  assert.notStrictEqual(hasil.attempts[0].soal[0].opsi, soalBaru[0].opsi);
});
