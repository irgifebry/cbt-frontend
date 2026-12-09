import test from 'node:test';
import assert from 'node:assert/strict';
import { simpanSesiCbt, bacaSesiCbt, hapusSesiCbt } from './sesiCbt.js';

function buatStoragePalsu() {
  const data = new Map();
  return {
    getItem: (kunci) => (data.has(kunci) ? data.get(kunci) : null),
    setItem: (kunci, nilai) => data.set(kunci, String(nilai)),
    removeItem: (kunci) => data.delete(kunci),
    daftarKunci: () => [...data.keys()],
  };
}

test('sesi tersimpan dan terbaca kembali dengan kunci CBT', () => {
  const storage = buatStoragePalsu();

  simpanSesiCbt(storage, { token: 'abc', peran: 'peserta' });

  assert.deepEqual(bacaSesiCbt(storage), { token: 'abc', peran: 'peserta' });
  assert.deepEqual(storage.daftarKunci().sort(), ['cbt_peran', 'cbt_token']);
});

test('sesi tidak memakai kunci LMS user_token/user_role', () => {
  const storage = buatStoragePalsu();

  simpanSesiCbt(storage, { token: 'abc', peran: 'peserta' });

  assert.equal(storage.getItem('user_token'), null);
  assert.equal(storage.getItem('user_role'), null);
  assert.equal(storage.daftarKunci().includes('user_token'), false);
  assert.equal(storage.daftarKunci().includes('user_role'), false);
});

test('hapusSesiCbt mengembalikan null dan mengosongkan kunci', () => {
  const storage = buatStoragePalsu();
  simpanSesiCbt(storage, { token: 'abc', peran: 'peserta' });

  hapusSesiCbt(storage);

  assert.equal(bacaSesiCbt(storage), null);
  assert.deepEqual(storage.daftarKunci(), []);
});

test('bacaSesiCbt mengembalikan null bila storage kosong atau salah satu kunci kosong', () => {
  const kosong = buatStoragePalsu();
  assert.equal(bacaSesiCbt(kosong), null);

  const hanyaToken = buatStoragePalsu();
  hanyaToken.setItem('cbt_token', 'abc');
  assert.equal(bacaSesiCbt(hanyaToken), null);

  const hanyaPeran = buatStoragePalsu();
  hanyaPeran.setItem('cbt_peran', 'peserta');
  assert.equal(bacaSesiCbt(hanyaPeran), null);
});

test('payload tidak lengkap ditolak dan tidak mengubah storage', () => {
  const storage = buatStoragePalsu();
  assert.throws(() => simpanSesiCbt(storage, { token: 'abc' }), TypeError);
  assert.throws(() => simpanSesiCbt(storage, { peran: 'peserta' }), TypeError);
  assert.throws(() => simpanSesiCbt(storage, { token: 123, peran: 'peserta' }), TypeError);
  assert.equal(storage.getItem('cbt_token'), null);
  assert.equal(storage.getItem('cbt_peran'), null);
});
