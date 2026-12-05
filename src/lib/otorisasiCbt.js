/**
 * Pemeriksaan peran murni untuk guard rute CBT. Hanya `instruktur` dan
 * `peserta` yang dikenal; admin tidak dibuat.
 *
 * @param {unknown} peran
 * @param {string[]} daftarPeran
 * @returns {boolean}
 */
export function peranDiizinkan(peran, daftarPeran) {
  if (typeof peran !== 'string' || !Array.isArray(daftarPeran)) return false;
  return daftarPeran.includes(peran);
}
