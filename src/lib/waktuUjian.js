/**
 * Pengurang sisa waktu murni untuk tampilan hitung mundur demo.
 * Tidak ada aturan expiry atau pengumpulan otomatis: perilaku itu masih
 * menunggu keputusan Q10, jadi fungsi ini hanya menjaga angka tetap >= 0.
 *
 * @param {number} sisaDetik
 * @returns {number}
 */
export function kurangiDetik(sisaDetik) {
  if (!Number.isFinite(sisaDetik)) return 0;
  return Math.max(0, sisaDetik - 1);
}
