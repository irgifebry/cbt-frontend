# cbt-frontend — Antarmuka Web CBT U-Cademy

Frontend web untuk **CBT internal pengganti layanan/API CBT eksternal** U-Cademy. Sistemnya fully internal — tidak ada panggilan ke API CBT eksternal — dan berfokus pada penilaian, bukan platform kursus lengkap. Mesin ini **dibangun dan diuji terpisah** di `cbt-api` + `cbt-frontend` sebelum dipindahkan ke LMS saat migrasi kelak; fase ini **tidak mengubah** `lms-backend`, `lms-frontend`, atau `lms-mobile`. Repositori ini adalah media demonstrasi/pengujian, **bukan UI produksi**, dan belum menggantikan alur lama `link_cbt` / `token_cbt` / `nilai_cbt`.

> **Arah 4 Desember 2026** (sumber: Irgi Febryansyah, penulis skripsi): `cbt-api` menjadi satu-satunya sumber identitas pada fase pengujian (akun internal, token `cbt_token`; mode `lms` hanya *seam* migrasi, belum diaktifkan). **Q01–Q11 tetap terbuka** dan usulannya bersifat **provisional, bukan keputusan Pak Fitrah**. **Q12 kini pertanyaan migrasi**, bukan penghalang fase pengujian. Pak Fitrah tetap dosen pembimbing.

- Layanan API: [`cbt-api`](https://github.com/irgifebry/cbt-api)
- Catatan untuk skripsi: [Catatan skripsi — antarmuka web CBT](docs/cbt-ui-catatan-skripsi.md)
- Peta integrasi LMS produksi: [referensi migrasi aktif](docs/peta-integrasi-lms-cbt.md)
- Kontrak migrasi LMS: [tabel pemetaan field/token/format dan urutan perubahan](docs/kontrak-migrasi-lms.md)
- Kebutuhan dan batas: [`CBT-API.md`](CBT-API.md) · [matriks kebutuhan](docs/cbt-requirements-matrix.md) · [catatan konsultasi](docs/pertanyaan-konfirmasi-dosen-pembimbing-cbt.md) · [lembar konsultasi 1 halaman](docs/lembar-konsultasi-cbt.md) · [cakupan seluruh CBT](docs/cakupan-seluruh-cbt.md)

## Diagram cakupan

<p align="center">
  <img src="docs/diagram-cakupan.png" alt="Diagram cakupan seluruh CBT U-Cademy" width="1280">
</p>

Diagram ini menampilkan `cbt-api` dan `cbt-frontend` sebagai blok produk CBT internal yang dibangun dan diuji terpisah. LMS tampil hanya sebagai **target migrasi** bersaris putus-putus — belum diintegrasikan, menunggu pengujian — bukan zona yang sudah terhubung.

Versi sumber: [HTML](docs/diagram-cakupan.html) · [SVG](docs/diagram-cakupan.svg).

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env
npm run dev -- --host 127.0.0.1
```

## Antarmuka CBT (pengembangan)

Bagian ini mendokumentasikan antarmuka web di repositori ini untuk **pengujian dan demonstrasi CBT internal pengganti layanan eksternal**. Antarmuka ini **bukan produksi** dan **belum menggantikan** alur CBT lama di LMS (`link_cbt` / `token_cbt` / `nilai_cbt`); alur lama tetap utuh dan menjadi **acuan migrasi** setelah pengujian selesai. Satu-satunya jalur yang dibangun pada fase ini adalah UI → `cbt-api` (Pendekatan A); tidak ada proxy melalui `lms-backend`. Pekerjaan di repo ini tidak mengubah `lms-backend/`, `lms-frontend/`, `lms-mobile/`, maupun `cbt-api/`.

Ringkasan untuk keperluan skripsi — batas cabang, keputusan arsitektur, status kebutuhan, bukti verifikasi, dan keterbatasan — ada di [Catatan skripsi — antarmuka web CBT](docs/cbt-ui-catatan-skripsi.md). Peta menyeluruh seluruh cakupan CBT (PRD, API, UI, integrasi LMS, dan keputusan yang masih menunggu dosen) ada di [Dokumen cakupan seluruh CBT](docs/cakupan-seluruh-cbt.md) dan [diagram cakupannya](docs/diagram-cakupan.html).

### Konfigurasi

Salin `.env.example` menjadi `.env`, lalu atur:

- `VITE_CBT_API_BASE_URL` — URL dasar API CBT (nilai contoh: `http://127.0.0.1:8000/api`). Klien HTTP terpisah di `src/config/cbtApi.js` memakai variabel ini dan memasang header `Authorization: Bearer <cbt_token>` dari sesi CBT sendiri.
- `VITE_CBT_AUTH_MODE` — `internal` (default) memakai `cbt_token`/`cbt_peran` dari `src/lib/sesiCbt.js`. Cabang `lms` hanya *seam* migrasi yang membaca `user_token` dan **belum diaktifkan/diuji**; alur CBT tidak boleh memakai `user_token`/`user_role` LMS.

### Autentikasi internal untuk pengujian

Pintu masuk CBT adalah `/cbt/login` (`/` mengarah ke sana). Halaman ini memanggil `POST /api/login` di `cbt-api`, menyimpan `cbt_token` dan `cbt_peran` lewat `simpanSesiCbt()` **hanya saat respons sukses**, lalu memanggil `GET /api/me` dengan Bearer untuk memverifikasi token dan mengarahkan ke `/cbt` (peserta) atau `/dosen/cbt/ujian` (instruktur). Login gagal menampilkan pesan dari server dan tidak menyimpan token.

Rute `/cbt/*` dan `/dosen/cbt/*` dijaga `ProtectedRouteCbt`: tanpa sesi diarahkan ke `/cbt/login`; peran yang tidak sesuai diarahkan ke halaman sesuai perannya. Kunci yang dipakai adalah `cbt_token` dan `cbt_peran` di `localStorage` — **bukan** `user_token`/`user_role` milik LMS. `src/config/api.js` (client LMS lama) tidak diubah.

Autentikasi ini **hanya untuk pengujian internal**: `cbt-api` adalah satu-satunya sumber identitas pada fase ini dan mode `lms` belum aktif. Ini bukan autentikasi produksi dan tidak mengubah alur `link_cbt`/`token_cbt`/`nilai_cbt`. Batasan demo yang masih ada: respons profil/peran yang malformed menampilkan pesan koneksi generik; rute yang tidak dikenal masih dialihkan ke `/login-admin` (login LMS lama); layout instruktur masih memakai `ProfileProvider` LMS yang memanggil `/profile` dengan `user_token`, sehingga profil kosong pada sesi CBT murni. Rincian, skenario uji, dan bukti tampilan ada di [catatan skripsi](docs/cbt-ui-catatan-skripsi.md) dan [bukti verifikasi](docs/bukti-verifikasi-cbt-ui.md).

### Adapter data dan rute

Sampai endpoint bisnis CBT tersedia, seluruh data memakai **mock adapter** (`src/services/cbt/mockAdapter.js`) yang diekspor melalui `src/services/cbt/index.js`. Saat endpoint nyata siap, penggantian dilakukan pada ekspor `cbtAdapter` di `index.js` tanpa mengubah pemanggil di UI.

Rute peserta: `/cbt`, `/cbt/attempt/:id/konfirmasi`, dan `/cbt/attempt/:id`. Rute pengajar: `/dosen/cbt/ujian`, `/dosen/cbt/ujian/:id/edit`, `/dosen/cbt/ujian/:id/soal`, `/dosen/cbt/ujian/:id/attempt`, `/dosen/cbt/attempt/:id/proctor`, dan `/dosen/cbt/attempt/:id/nilai`.

### Validasi bobot

Bobot tiap soal harus berupa angka dan tidak boleh negatif; total lebih dari 100 ditolak. Total di bawah 100 diterima apa adanya, tanpa normalisasi.

### Penyimpanan soal

Setiap kali tombol **Simpan soal** ditekan, editor membuat id unik (`crypto.randomUUID()`) sehingga dua penyimpanan berturut-turut tidak saling menimpa. Adapter juga membuat id bila pemanggil tidak mengirimkannya. Opsi jawaban disalin sebelum disimpan, sehingga perubahan pada objek yang dikirim tidak mengubah data tersimpan.

### Penilaian manual

Nilai soal esai dan unggah dokumen wajib diisi dengan angka. Bila kosong atau bukan angka, validasi ditampilkan di samping kolom dan `saveGrade` tidak dipanggil.

### Penyimpanan jawaban dan pengumpulan

Jawaban disimpan dengan debounce 800 ms per soal. Tombol **Kumpulkan** mengosongkan antrean terlebih dahulu: timer yang masih tertunda dibatalkan, jawabannya segera dikirim, dan seluruh pengiriman (termasuk yang sudah berjalan) ditunggu sebelum `submitAttempt` dipanggil. Jika ada pengiriman yang gagal, pengumpulan dibatalkan dan pesan kesalahan ditampilkan kepada peserta.

### Verifikasi lokal

Laporan uji end-to-end browser: [24 skenario 28 November–9 Desember 2026](docs/e2e-browser-28-11-2026.md). Data contoh: 10 soal campuran empat tipe; state lama 3 soal di sessionStorage otomatis dimigrasikan. Navigasi soal berupa card sidebar dengan penanda aktif hijau, sudah dijawab hijau muda, belum dijawab kuning; tombol **Kumpulkan** hanya muncul pada soal terakhir. Sisa waktu hanya dihitung mundur untuk tampilan; tidak ada auto-submit atau expiry (Q10). Untuk alur login/guard, jalankan `cbt-api` terlebih dahulu; bukti login gagal, login peserta sukses, dan login instruktur ada di [lampiran catatan skripsi](docs/cbt-ui-catatan-skripsi.md#8-lampiran-tampilan) serta [bukti verifikasi](docs/bukti-verifikasi-cbt-ui.md).

Jalankan dari direktori `cbt-frontend/`:

```bash
npm install
node --test src/lib/*.test.js src/services/cbt/*.test.js
npm run build
npm run lint
```

`npm run lint` saat ini masih melaporkan kesalahan yang sudah ada sebelumnya dan tidak terkait dengan CBT; untuk memeriksa hanya berkas yang diubah, jalankan `npx eslint <berkas>`.

### Batasan keputusan

Pertanyaan `CBT-Q01` sampai `CBT-Q11` dalam `docs/cbt-requirements-matrix.md` **masih terbuka**; usulannya bersifat **provisional, bukan keputusan Pak Fitrah**. Implementasi antarmuka ini hanya memakai asumsi kerja untuk keperluan pengembangan/pengujian. `CBT-Q12` sejak 4 Desember 2026 adalah **pertanyaan migrasi**, bukan penghalang fase pengujian — rinciannya di [peta integrasi](docs/peta-integrasi-lms-cbt.md). Rincian asumsi dan usulan ada pada `docs/superpowers/specs/2026-11-25-cbt-web-ui-design.md`; konsultasikan kembali sebelum menetapkan perilaku akhir.
