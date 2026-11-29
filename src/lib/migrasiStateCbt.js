/**
 * Menyesuaikan state demo yang tersimpan di sessionStorage dengan daftar soal
 * terbaru. Jawaban lama tetap dipertahankan berdasarkan id soal, sehingga
 * pengguna yang sudah mengisi ujian tidak kehilangan pekerjaannya.
 *
 * @param {object} data state lama yang dibaca dari sessionStorage
 * @param {Array<object>} soalTerbaru daftar soal dari data contoh saat ini
 * @returns {object}
 */
const salin = (nilai) => JSON.parse(JSON.stringify(nilai));

export function migrasiStateCbt(data, soalTerbaru) {
  if (!data || !Array.isArray(data.attempts) || !Array.isArray(soalTerbaru)) {
    return data;
  }

  return {
    ...salin(data),
    attempts: data.attempts.map((attempt) => {
      const soalLama = Array.isArray(attempt.soal) ? attempt.soal : [];
      return {
        ...salin(attempt),
        soal: salin(soalTerbaru).map((soal) => {
          const sebelumnya = soalLama.find((item) => item?.id === soal.id);
          return {
            ...soal,
            jawabanTersimpan:
              sebelumnya?.jawabanTersimpan ?? soal.jawabanTersimpan ?? null,
          };
        }),
      };
    }),
  };
}
