/**
 * Pemeriksaan peran murni untuk guard rute CBT. Hanya `instruktur` dan
 * `peserta` yang dikenal; admin tidak dibuat.
 *
 * @param {unknown} peran
 * @param {string[]} daftarPeran
 * @returns {boolean}
 */
const PERAN_DIKENAL = ['instruktur', 'peserta'];

export function peranDiizinkan(peran, daftarPeran) {
  if (typeof peran !== 'string' || !Array.isArray(daftarPeran)) return false;
  // Admin dan peran lain di luar CBT tidak pernah diizinkan, bahkan bila
  // keliru dimasukkan ke daftar oleh pemanggil.
  if (!PERAN_DIKENAL.includes(peran)) return false;
  return daftarPeran.includes(peran);
}
