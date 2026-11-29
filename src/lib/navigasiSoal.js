/**
 * Tombol pengumpulan sengaja hanya tersedia pada soal terakhir, sehingga
 * peserta melangkah lewat "Selanjutnya" sampai akhir sebelum mengumpulkan.
 * Ini murni aturan tampilan; tidak mengubah status attempt atau aturan Q10.
 *
 * @param {number} indeksSoal indeks soal yang sedang dibuka (mulai dari 0)
 * @param {number} jumlahSoal jumlah seluruh soal pada ujian
 * @returns {boolean}
 */
export function tampilkanTombolKumpulkan(indeksSoal, jumlahSoal) {
  if (!Number.isInteger(indeksSoal) || !Number.isInteger(jumlahSoal)) {
    return false;
  }
  if (jumlahSoal <= 0 || indeksSoal < 0) {
    return false;
  }
  return indeksSoal === jumlahSoal - 1;
}

/**
 * Status tampilan satu nomor soal pada sidebar. Nomor yang sedang dibuka
 * selalu menang atas status jawabannya.
 *
 * @param {number} indeks
 * @param {number} indeksAktif
 * @param {unknown} jawaban
 * @returns {'aktif'|'terisi'|'belum'}
 */
export function statusNavigasiSoal(indeks, indeksAktif, jawaban) {
  if (!Number.isInteger(indeks) || !Number.isInteger(indeksAktif)) {
    return 'belum';
  }
  if (indeks === indeksAktif) return 'aktif';
  return jawaban != null ? 'terisi' : 'belum';
}

const LABEL_STATUS = {
  aktif: 'Sedang dikerjakan',
  terisi: 'Sudah dijawab',
  belum: 'Belum dijawab',
};

/** Label tekstual agar status tidak hanya dibedakan oleh warna. */
export function labelStatusNavigasi(status) {
  return LABEL_STATUS[status] ?? LABEL_STATUS.belum;
}

const KELAS_STATUS = {
  aktif: 'border border-[#167A61] bg-[#167A61] text-white',
  terisi: 'border border-[#167A61]/30 bg-[#167A61]/10 text-[#167A61]',
  belum: 'border border-amber-300 bg-amber-50 text-amber-800',
};

export function kelasStatusNavigasi(status) {
  return KELAS_STATUS[status] ?? KELAS_STATUS.belum;
}
