# AGENTS.md

Panduan untuk agen AI yang bekerja di repositori `cbt-frontend` (antarmuka web CBT mandiri U-Cademy).

## Konteks singkat

- Repo: `github.com/irgifebry/cbt-frontend`, dibuat 26 November 2026 dari salinan aplikasi `lms-frontend` + fitur CBT.
- Tujuan: **media demonstrasi dan pengujian internal**, bukan produksi. Memakai mock adapter, ID contoh, dan `sessionStorage`.
- Backend `cbt-api` adalah repo terpisah: `GET /api/health` dan endpoint auth internal `/register`, `/login`, `/logout`, `/me` untuk pengujian; endpoint bisnis ujian belum ada.
- **Identitas alur CBT** berasal dari akun internal `cbt-api` lewat `/cbt/login`. Kunci sesi `cbt_token`/`cbt_peran` (`src/lib/sesiCbt.js`) disimpan di `localStorage`; **`user_token`/`user_role` LMS tidak dipakai** alur CBT. `VITE_CBT_AUTH_MODE=internal` adalah default; cabang `lms` hanya *seam* migrasi, **belum diaktifkan/diuji**. Autentikasi ini **hanya untuk pengujian**, bukan produksi.
- **Arah produk terbaru (22 Desember 2026):** layanan belajar online mandiri, tidak terikat kampus, dalam kategori seperti Ruangguru (acuan kategori, bukan spesifikasi fitur). Gunakan konsep guru/tutor dan siswa; cakupan fitur selain CBT belum ditetapkan. CBT yang sudah dibangun tetap merupakan bagian mandiri yang diuji di `cbt-api` + `cbt-frontend`.
- Q01–Q11 adalah aturan produk yang masih terbuka, bukan pertanyaan yang menunggu dosen. Dokumen lama yang menyebut Pak Fitrah dan Q12/LMS adalah konteks historis, bukan keputusan atau rencana aktif.
- Posisikan repo ini sebagai proyek internal U-Cademy dalam dokumentasi dan metadata publik: jangan bawa konteks akademik personal penulis ke teks, nama file, atau metadata repo.
- Alur lama `link_cbt` / `token_cbt` / `nilai_cbt` di LMS tetap berfungsi; UI ini **tidak** menggantikannya.

## Aturan kerja

1. Sebelum mengubah cakupan atau arsitektur, baca `docs/cakupan-seluruh-cbt.md` bersama arah produk terbaru di root `AGENTS.md`. `docs/lembar-konsultasi-cbt.md` kini berisi daftar aturan produk yang masih terbuka, bukan lembar konsultasi dosen. `docs/peta-integrasi-lms-cbt.md` dan `docs/kontrak-migrasi-lms.md` adalah proposal historis; jangan anggap integrasi LMS sebagai rencana aktif tanpa permintaan eksplisit. Untuk ringkasan antarmuka baca `docs/cbt-ui-catatan.md`; untuk status aturan baca `docs/cbt-requirements-matrix.md`.
2. Setiap perubahan kode harus disertai pembaruan dokumentasi yang sama (CBT-R12): README, OpenAPI/ERD bila relevan, contoh request/response, dan langkah verifikasi.
3. Jangan menambah dependency npm tanpa kebutuhan nyata. Test memakai `node --test` bawaan Node.
4. `npm run lint` penuh gagal karena ~103 error lama di luar CBT; gate yang benar adalah `npx eslint <berkas yang diubah>` + `npm run build`.
5. Jangan mengubah `lms-backend/`, `lms-frontend/`, `lms-mobile/`, atau `cbt-api/` dari repo ini.
6. Jangan mengaktifkan halaman hasil/publikasi hasil sebelum Q04 diputuskan. Jangan menambah peringatan, penghentian, atau penalti proctoring sebelum Q08/Q09 diputuskan.
7. Jangan diam-diam menormalisasi bobot di bawah 100 (Q02), menambah aturan attempt (Q03), atau memvalidasi format unggahan (Q06).
8. Jangan memakai `user_token`/`user_role` LMS untuk alur CBT dan jangan mengaktifkan `VITE_CBT_AUTH_MODE=lms` tanpa izin eksplisit. Jangan menyebut autentikasi internal ini sebagai autentikasi produksi.
9. Jangan mengubah halaman login LMS lama, rute catch-all `/login-admin`, atau `ProfileProvider` layout dosen tanpa izin: mengubahnya dapat merusak konsumen LMS yang masih ada.

## Perintah

```bash
npm install
npm run dev -- --host 127.0.0.1
node --test src/lib/*.test.js src/services/cbt/*.test.js
npm run build
npx eslint src/lib src/services/cbt src/pages/peserta src/pages/dosen/cbt src/components/peserta src/components/dosen/cbt
```

Jika `npm ci` gagal karena izin cache npm (`EACCES`), pakai ulang `node_modules` yang sudah ada melalui symlink; ini penyesuaian lingkungan, bukan perubahan kode.

## Struktur penting

- `src/config/api.js` — client LMS lama (jangan diubah).
- `src/config/cbtApi.js` — client kedua ke `cbt-api`; interceptor Bearer memilih token dari `bacaSesiCbt(localStorage)` pada mode `internal` (default), atau `user_token` hanya pada cabang `lms` yang belum aktif. Endpoint auth (`/login`, `/me`) dipakai halaman login; endpoint bisnis lain belum ada.
- `src/lib/sesiCbt.js` — sesi CBT murni (`cbt_token`/`cbt_peran`); `src/lib/otorisasiCbt.js` — `peranDiizinkan`.
- `src/pages/auth/LoginCbtPage.jsx` — login internal (`POST /login`, verifikasi `/me`, simpan sesi hanya saat sukses).
- `src/components/routes/ProtectedRouteCbt.jsx` — guard `/cbt/*` (peserta) dan `/dosen/cbt/*` (instruktur).
- `src/services/cbt/index.js` — titik ganti `cbtAdapter` dari mock ke HTTP.
- `src/lib/` — logika murni: `autosave.js`, `bobot.js`, `cbtErrors.js`, `proctorEvents.js`, `jawabanUpload.js` (normalisasi `File` jadi nama berkas), `navigasiSoal.js` (tombol Kumpulkan di soal terakhir + status sidebar), `waktuUjian.js` (hitung mundur tampilan), `migrasiStateCbt.js` (state lama 3 soal naik ke 10).
- `src/pages/peserta/`, `src/pages/dosen/cbt/` — layar CBT.
- `docs/screenshots/` — bukti tampilan hasil uji end-to-end.

## Verifikasi terakhir

64/64 test murni lulus, build lulus, uji end-to-end Orca CLI/`agent-browser` berhasil, dan 24 skenario browser 28 Nov–9 Des semua lulus (termasuk resume empat tipe soal dan audit fokus); tombol Selanjutnya hijau sebagai aksi utama; navigasi 10 soal memakai grid 4 kolom; 10 soal contoh campuran empat tipe; navigasi sidebar berstatus, tombol Kumpulkan hanya di soal terakhir, sisa waktu dihitung mundur sebagai tampilan (lihat `docs/e2e-browser-28-11-2026.md`). E2E login internal: login gagal tidak menyimpan `cbt_token`; peserta dialihkan dari rute instruktur; instruktur masuk ke `/dosen/cbt/ujian` dengan `cbt_peran = instruktur`; `user_token` tetap null. Bukti: `docs/bukti-verifikasi-cbt-ui.md`, `docs/cbt-ui-catatan.md` (lampiran tiga screenshot login), dan `docs/screenshots/`.

Batasan demo autentikasi (sengaja tidak diperbaiki): respons profil/peran malformed memakai pesan koneksi generik; catch-all masih ke `/login-admin`; layout instruktur memakai `ProfileProvider` LMS yang memanggil `/profile` dengan `user_token`, sehingga profil kosong pada sesi CBT murni.

## Kewajiban pembaruan menyeluruh

Setiap perubahan pada CBT — kode, dokumentasi, atau konfigurasi — wajib diikuti pembaruan yang sesuai agar tidak ada yang tertinggal:

1. **Dokumentasi:** README, `docs/cakupan-seluruh-cbt.md`, `docs/cbt-ui-catatan.md`, OpenAPI/ERD bila kontrak atau skema berubah, contoh request/response, dan langkah verifikasi (CBT-R12).
2. **Diagram:** bila cakupan, arsitektur, atau status keputusan berubah, perbarui diagram cakupan memakai skill `diagram-design`. Diagram cakupan tersedia di `docs/diagram-cakupan.html`, dengan `diagram-cakupan.png` dan `diagram-cakupan.svg` di folder yang sama; perbarui bila cakupan atau arsitektur berubah.
3. **Repository:** jaga metadata GitHub (deskripsi About, homepage, topics), status branch, dan sinkronisasi remote agar tetap rapi.
4. **Memori AI:** perbarui `AGENTS.md` dan `CLAUDE.md` (root serta repo terkait) bila aturan, status, atau keputusan berubah, supaya agen baru otomatis mengikuti keadaan terbaru.
5. **Screenshot UI:** setiap perubahan tampilan wajib diambil screenshot terbaru (memakai `agent-browser` atau Orca), disimpan di `cbt-frontend/docs/screenshots/`, lalu diperbarui pada lampiran `docs/cbt-ui-catatan.md`. Jangan membiarkan screenshot lama menggambarkan UI yang sudah berubah.

Jangan menganggap pekerjaan selesai sebelum kelima hal di atas dicek.
