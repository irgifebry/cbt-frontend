/**
 * Sesi CBT mandiri, disimpan pada storage yang disuntikkan (murni, tanpa
 * window/localStorage global supaya mudah diuji). Kuncinya `cbt_token` dan
 * `cbt_peran`, bukan `user_token`/`user_role` milik LMS.
 */

const KUNCI_TOKEN = 'cbt_token';
const KUNCI_PERAN = 'cbt_peran';

/**
 * Hanya menyimpan sesi yang utuh: token dan peran harus string tidak kosong.
 * Payload sebagian tidak ditulis sama sekali agar tidak ada sesi menyesatkan.
 *
 * @param {{getItem: Function, setItem: Function, removeItem: Function}} storage
 * @param {{token: string, peran: string}} sesi
 */
export function simpanSesiCbt(storage, { token, peran } = {}) {
  if (typeof token !== 'string' || token === '') {
    throw new TypeError('Token sesi CBT wajib berupa string tidak kosong.');
  }
  if (typeof peran !== 'string' || peran === '') {
    throw new TypeError('Peran sesi CBT wajib berupa string tidak kosong.');
  }

  storage.setItem(KUNCI_TOKEN, token);
  storage.setItem(KUNCI_PERAN, peran);
}

/**
 * @param {{getItem: Function}} storage
 * @returns {{token: string, peran: string} | null}
 */
export function bacaSesiCbt(storage) {
  const token = storage.getItem(KUNCI_TOKEN);
  const peran = storage.getItem(KUNCI_PERAN);
  if (!token || !peran) return null;
  return { token, peran };
}

/** @param {{removeItem: Function}} storage */
export function hapusSesiCbt(storage) {
  storage.removeItem(KUNCI_TOKEN);
  storage.removeItem(KUNCI_PERAN);
}
