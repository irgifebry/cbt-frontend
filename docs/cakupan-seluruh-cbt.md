# Dokumen Cakupan Seluruh CBT U-Cademy

**Tanggal:** 26 November 2026 · **Diperbarui:** 4 Desember 2026
**Status:** Dokumen pemetaan cakupan — bukan dokumen persetujuan pembimbing
**Cakupan:** Seluruh ekosistem CBT internal pengganti layanan eksternal U-Cademy: PRD, API mandiri, antarmuka web untuk pengujian, jalur LMS lama sebagai acuan migrasi, keputusan terbuka, dan rencana lanjutan.

Dokumen ini menjawab satu pertanyaan: **"Apa saja yang termasuk CBT, apa yang sudah dibuat, apa yang belum, dan apa yang masih menunggu keputusan dosen?"** Untuk rincian teknis per komponen, rujuk tautan di bagian 10.

> **Perubahan arah — 4 Desember 2026** (sumber: Irgi Febryansyah, penulis skripsi): skripsi membangun **CBT internal pengganti layanan/API CBT eksternal** — fully internal, tanpa panggilan ke API eksternal, dan berfokus pada CBT, bukan platform kursus lengkap. Fase pengujian dibangun terpisah di `cbt-api` + `cbt-frontend` dan **tidak mengubah** `lms-backend`, `lms-frontend`, atau `lms-mobile`. Jalur `link_cbt` / `token_cbt` / `nilai_cbt` tetap utuh sebagai **acuan migrasi**. `cbt-api` adalah satu-satunya sumber identitas pada fase ini (akun internal, token `cbt_token`); mode `lms` disiapkan sebagai *seam* migrasi, belum diaktifkan. **Q01–Q11 tetap terbuka**; seluruh usulan bersifat **provisional, bukan keputusan Pak Fitrah**. **Q12 diubah menjadi pertanyaan migrasi**, bukan penghalang fase pengujian. Pak Fitrah tetap dosen pembimbing.

---

## 1. Peta ekosistem

| Komponen | Repositori | Peran terhadap CBT | Status saat ini |
|---|---|---|---|
| PRD CBT | `CBT-API.md` (root workspace, disalin ke repo ini) | Sumber kebutuhan dan aturan bisnis CBT internal | Draf revisi 4 Desember 2026; Q01–Q11 menunggu konfirmasi (Bab 17) |
| API CBT | `cbt-api` (`github.com/irgifebry/cbt-api`) | Backend mandiri + basis data sendiri; satu-satunya sumber identitas pada fase pengujian | Fondasi: `GET /api/health`, response standar, ERD + schema skeleton 10 tabel dan data contoh, OpenAPI health, Postman; verifikasi lokal via `verify-local.sh` |
| Antarmuka web CBT | `cbt-frontend` (repo ini) | Klien web untuk pengujian/demonstrasi alur peserta dan instruktur | Alur utama lengkap dengan mock adapter; media pengujian, bukan UI produksi |
| Backend LMS | `lms-backend` | **Tidak lagi digunakan untuk CBT**; jalur lama dipertahankan sebagai acuan migrasi | **Tidak diubah**; memakai `link_cbt`, `token_cbt`, `nilai_cbt` |
| Frontend LMS | `lms-frontend` | **Tidak lagi digunakan untuk CBT**; konsumen alur lama adalah acuan migrasi | **Tidak diubah**; `TugasModal`, `DetailProgressModal`, `getLaunchUrl` |
| Mobile LMS | `lms-mobile` | **Tidak lagi digunakan untuk CBT**; daftar tugas/nilai lama adalah acuan migrasi | **Tidak diubah**; belum ada masuk ujian CBT |

**Catatan penting:** PRD revisi 4 Desember 2026 sudah memakai arah internal. Ketergantungan pada backend/autentikasi Ucademy dan login/enrollment LMS **dihapus dari kewajiban fase pengujian**; ketiganya hanya dibahas sebagai acuan migrasi (PRD Bab 1.1 dan Bab 18). Rincian teknisnya ada di [peta integrasi — referensi migrasi aktif](peta-integrasi-lms-cbt.md).

---

## 2. Cakupan menurut PRD

### 2.1 Termasuk cakupan (PRD Bab 2.1)

1. Audit dan pemanfaatan backend Ucademy
2. Integrasi autentikasi dan otorisasi
3. Manajemen ujian
4. Manajemen bank soal
5. Manajemen pilihan jawaban
6. Pengaturan bobot soal
7. Publikasi ujian
8. Pelaksanaan ujian dan sesi pengerjaan
9. Penyimpanan jawaban peserta
10. Pengumpulan jawaban
11. Penilaian otomatis dan manual
12. Pengelolaan hasil ujian
13. Pengelolaan file jawaban
14. Pemantauan ujian dasar
15. Dokumentasi API
16. Pengujian API

**Penyesuaian arah 4 Desember 2026:** butir 1 (audit/pemanfaatan backend Ucademy) **tidak termasuk fase pengujian** dan hanya menjadi acuan migrasi. Butir 2 dibaca sebagai autentikasi/otorisasi **internal** di `cbt-api` (akun dan token `cbt_token`), bukan login LMS; pemetaan ke akun LMS adalah pekerjaan migrasi. Butir 3–16 tetap menjadi cakupan mesin CBT internal, dengan detail yang bergantung pada Q01–Q11 bersifat **provisional**.

### 2.2 Di luar cakupan (PRD Bab 2.2)

Di luar cakupan fase pengujian ini: pengembangan LMS keseluruhan (`lms-backend`/`lms-frontend`/`lms-mobile`), perubahan pada jalur `link_cbt`/`token_cbt`/`nilai_cbt`, integrasi login/enrollment LMS (sekarang bagian dari pertanyaan migrasi Q12), panggilan ke layanan/API CBT eksternal, sistem autentikasi produksi, UI produksi CBT, webcam/face recognition/eye tracking/AI cheating detection, screen recording, device monitoring, dan fitur proctoring lanjutan.

**Penyesuaian penulis:** CBT internal **menggantikan** layanan/API CBT eksternal, tetapi dibangun dan diuji terpisah di `cbt-api` + `cbt-frontend`. `cbt-frontend` adalah media demonstrasi/pengujian, bukan UI produksi, belum menggantikan alur LMS sebelum migrasi, dan bukan keputusan pembimbing.

### 2.3 Aktor (PRD Bab 5)

| Aktor | Kebutuhan utama |
|---|---|
| Instruktur | Mengelola ujian, soal, penilaian, hasil, riwayat proctor memakai akun internal `cbt-api` |
| Peserta | Mengakses ujian, menjawab, mengumpulkan, melihat hasil sesuai kebijakan |
| Sistem | Memvalidasi proses dan menjaga konsistensi data |
| Klien `cbt-frontend` | Mengonsumsi endpoint `cbt-api` atas nama Instruktur/Peserta; bukan konsumen LMS pada fase pengujian |

Peran Dosen/Mahasiswa/Admin milik LMS **belum aktif** pada fase pengujian; pemetaannya menjadi bagian dari migrasi (Q12).

---

## 3. Status implementasi per lapisan

### 3.1 `cbt-api` — backend mandiri

| Item | Status | Bukti |
|---|---|---|
| Laravel 13 / PHP 8.3 / Docker / SQLite | Selesai | `Dockerfile`, `composer.json`, `scripts/verify-local.sh` |
| `GET /api/health` | Selesai | `routes/api.php` |
| Format response seragam + global exception handler | Selesai | `app/Traits/ApiResponse.php`, `bootstrap/app.php`, `tests/Feature/ApiResponseFormatTest.php` |
| ERD konseptual 10 entitas (PRD Bab 9) | Selesai (ERD + skema fisik skeleton) | `../../cbt-api/docs/erd-konseptual.md` §4 (workspace) |
| OpenAPI untuk endpoint yang ada | Selesai (health only) | `docs/openapi.yaml` |
| Koleksi Postman | Selesai (health only) | `docs/postman/CBT-API.postman_collection.json` |
| Verifikasi lokal | Selesai | `cbt-api/scripts/verify-local.sh` (CI GitHub dihapus 28 Nov 2026 karena akun terkunci billing) |
| Migrasi tabel CBT | Selesai sebagai *schema skeleton* — tanpa kebijakan Q01–Q11 | `../../cbt-api/database/migrations/2026_11_28_000001_create_cbt_schema_skeleton.php`, `../../cbt-api/tests/Feature/CbtSchemaSkeletonTest.php` (workspace) |
| Endpoint bisnis (ujian, soal, attempt, jawaban, nilai, hasil, proctor) | **Belum** | Hanya rancangan PRD Bab 7 |
| Autentikasi internal (`cbt_token`, akun Instruktur/Peserta) | **Selesai untuk pengujian** | Endpoint `/register`, `/login`, `/logout`, `/me` (Sanctum, akun seeder internal). Mode `lms` hanya *seam* migrasi, belum diaktifkan; ini bukan autentikasi produksi |

### 3.2 `cbt-frontend` — antarmuka web (repo ini)

| Fitur | Status | Keterangan |
|---|---|---|
| Daftar ujian peserta, konfirmasi, pengerjaan | Selesai (demo) | Route `/cbt`, `/cbt/attempt/:id/konfirmasi`, `/cbt/attempt/:id` |
| Empat tipe soal | Selesai (input) | 10 soal contoh: pilihan tunggal (3), pilihan ganda (2), esai (3), unggah dokumen (2) |
| Autosave per soal + idempotensi + `flush()` saat submit | Selesai (mock) | Status hanya muncul setelah adapter merespons |
| Tombol **Kumpulkan** di akhir ujian | Selesai | Hanya dirender pada soal terakhir; **Selanjutnya** berwarna hijau sebagai aksi utama sebelumnya |
| Hitung mundur sisa waktu | Selesai (tampilan) | Berjalan setelah ujian dimulai; tanpa expiry/auto-submit (Q10) |
| Navigasi soal sidebar | Selesai | Card dengan status aktif hijau, sudah dijawab hijau muda, belum dijawab kuning; grid 4 kolom agar tidak panjang, legenda tekstual, responsif |
| Aksesibilitas dasar | Selesai | Label input terasosiasi (`htmlFor`/`useId`), `aria-invalid`, indikator `:focus-visible` global, urutan Tab terverifikasi |
| Proctoring browser | Selesai (pencatatan) | `tab_hidden`, `fullscreen_exit`, `window_blur`; label Indonesia; tanpa konsekuensi (Q08/Q09) |
| Kelola ujian & soal instruktur | Selesai (demo) | Enam route di bawah `/dosen/cbt/...` dengan `ProtectedRouteCbt` (sesi CBT, bukan sesi LMS) |
| Validasi bobot > 100 dan bobot negatif | Selesai | Sesuai CBT-R05; untuk total < 100 UI sengaja **tidak menormalisasi** sebagai asumsi kerja — Q02 masih terbuka dan belum diputuskan dosen |
| Publikasi → editor read-only | Selesai | Sesuai arahan No. 9 yang sudah ada; Q07 masih terbuka |
| Monitoring attempt + riwayat proctor | Selesai | Tanpa label kecurangan/tindakan otomatis |
| Penilaian manual esai/dokumen | Selesai | Nilai kosong ditolak; tidak ada penilaian PG otomatis (Q01) |
| Halaman hasil / publikasi hasil | **Sengaja tidak diaktifkan** | Menunggu Q04 |
| Client HTTP ke `cbt-api` | Selesai (auth) | `src/config/cbtApi.js` memasang interceptor Bearer dari sesi CBT; endpoint bisnis lain belum ada sehingga data ujian tetap mock |
| Login CBT internal (`/cbt/login`) | Selesai (demo) | `POST /api/login` + `GET /api/me`; `cbt_token`/`cbt_peran` disimpan hanya saat sukses, login gagal tidak menyimpan token, pesan error dari server ditampilkan; khusus pengujian, mode `lms` tidak aktif |
| Guard rute CBT | Selesai | `ProtectedRouteCbt` memakai `bacaSesiCbt()` + `peranDiizinkan()` untuk `/cbt/*` (peserta) dan `/dosen/cbt/*` (instruktur); tanpa sesi → `/cbt/login`, peran salah → halaman sesuai peran; tidak memakai `user_token`/`user_role` LMS |
| Autentikasi/enrollment LMS | **Belum** | Bukan target fase pengujian — Q12 kini pertanyaan migrasi (lihat §7 dan peta integrasi) |
| Verifikasi | Selesai | 64/64 test murni, build, lint ter-scoped, E2E Orca CLI + agent-browser; 24 skenario browser 28 Nov–9 Des (semua lulus); E2E login peserta/instruktur + login gagal 4 Des 2026 dengan tiga screenshot (lihat [bukti verifikasi](bukti-verifikasi-cbt-ui.md)) |

### 3.3 Jalur LMS lama — acuan migrasi, tidak lagi dipakai untuk CBT

- Alur lama: dosen menyimpan `tugas.link_cbt` + `tugas.token_cbt`; backend membuat launch URL; nilai masuk `nilai_cbt` dan dipakai dashboard/sertifikat.
- Frontend lama memiliki `TugasModal`, `DetailProgressModal`, dan `tugasService.getLaunchUrl` (belum dipakai komponen).
- Mobile menampilkan status "Sudah Dikerjakan" dan nilai, tetapi belum membuka ujian.
- **Komponen LMS di atas tidak lagi digunakan untuk CBT pada fase pengujian ini.** Semua alur tetap berfungsi dan **tidak disentuh**; menjadi **acuan migrasi** saat CBT internal dipindahkan ke LMS kelak, setelah perubahan LMS diizinkan secara eksplisit. Lihat [peta integrasi — referensi migrasi aktif](peta-integrasi-lms-cbt.md).

---

## 4. Cakupan fungsional PRD vs kenyataan

| Kemampuan PRD | Rancangan endpoint | Realisasi server | Realisasi UI (demo) |
|---|---|---|---|
| Manajemen ujian + publikasi | `/assessments` (7 endpoint) | Belum ada | Ada (mock) |
| Bank soal + pilihan + bobot | `/questions`, `/assessments/{id}/questions` | Belum ada | Ada (mock, 4 tipe) |
| Sesi pengerjaan + status | `/attempts`, `/my-assessments` | Belum ada | Ada (mock) |
| Penyimpanan jawaban + unggah | `/attempts/{id}/answers...` | Belum ada | Ada (mock, tanpa validasi Q06) |
| Pengumpulan | `/attempts/{id}/submit` | Belum ada | Ada (mock, dengan flush) |
| Penilaian otomatis + manual | `/attempts/{id}/grading...` | Belum ada | Manual saja (mock); aturan Q01 provisional |
| Hasil ujian | `/attempts/{id}/result`, `/assessments/{id}/results` | Belum ada | Sengaja nonaktif (Q04) |
| Pemantauan ujian | `/attempts/{id}/proctor-events` | Belum ada | Pencatatan browser (mock); konsekuensi Q08/Q09 provisional |
| Autentikasi + otorisasi | Akun internal `cbt-api` dengan token `cbt_token`; mode `lms` sebagai *seam* migrasi (Q12 kini pertanyaan migrasi) | Endpoint auth internal `/register`, `/login`, `/logout`, `/me` tersedia untuk pengujian; otorisasi endpoint bisnis belum ada | Login `/cbt/login`, guard peran, sesi `cbt_token`/`cbt_peran`; **bukan** sesi LMS; hanya pengujian, bukan produksi |

---

## 5. Aturan bisnis (PRD Bab 10) dan statusnya

Sumber status: `CBT-API.md` Bab 10 dan Bab 17 serta `docs/cbt-requirements-matrix.md`. **Semua aturan yang bergantung pada Q01–Q11 ditandai provisional** — usulan penulis untuk diskusi, **bukan keputusan Pak Fitrah**. Aturan yang sudah diarahkan tetap menjadi kebutuhan, tetapi detail yang belum dijelaskan belum disetujui.

| ID | Aturan | Status saat ini |
|---|---|---|
| BR-01 | Hanya instruktur berwenang membuat ujian | **Provisional** — peran internal (`instruktur`/`peserta`) direncanakan; otorisasi belum ada. Q12 kini pertanyaan migrasi. |
| BR-02 | Peserta terdaftar pada kursus terkait | **Provisional** — referensi kursus internal di `cbt-api`; ID contoh. Q12 kini pertanyaan migrasi. |
| BR-03 | Ujian dipublikasikan sebelum dikerjakan | Konsep ada; server belum memvalidasi |
| BR-04 | Peserta tidak mulai di luar jadwal | **Provisional** — menunggu Q10 |
| BR-05 | Batas sesi pengerjaan | **Provisional** — menunggu Q03 |
| BR-06 | Total bobot ≤ 100 | **Diterapkan di UI**; server belum. **Provisional** untuk perlakuan total < 100 (Q02) |
| BR-07 | Timer mengikuti waktu server | **Provisional** — UI hanya menampilkan `sisaDetik` dari adapter; aturan Q10 belum |
| BR-08 | Jawaban tidak bisa diubah setelah dikumpulkan | Status attempt jadi "Selesai" di mock; server belum |
| BR-09 | Nilai manual ≤ bobot soal | Belum; form nilai mandiri |
| BR-10 | Hasil akhir menunggu penilaian manual | **Provisional** — terkait Q04; halaman hasil nonaktif |
| BR-11 | Peserta hanya akses sesi miliknya | **Provisional** — menunggu mekanisme akses internal (Q12 lama kini migrasi) |
| BR-12 | Aktivitas proctor bukan bukti kecurangan | **Dijaga UI** (tanpa label/penalti). **Provisional** untuk konsekuensi (Q08/Q09) |
| BR-13 | Kunci jawaban tidak ke endpoint peserta | **Dijaga mock** (allow-list); server belum. **Provisional** terkait visibilitas hasil (Q04) |
| BR-14 | Perubahan ujian tidak mengubah attempt aktif | **Provisional** — terkait Q07; editor published read-only |

---

## 6. Keputusan yang masih menunggu pembimbing

Sumber: `docs/cbt-requirements-matrix.md`, `docs/pertanyaan-konfirmasi-dosen-pembimbing-cbt.md`, `CBT-API.md` Bab 17. [Lembar konsultasi satu halaman](lembar-konsultasi-cbt.md) merangkum Q01–Q11 beserta opsi usulan **provisional** dan ruang jawaban.

Skema fisik `cbt-api` sudah dibuat sebagai *skeleton*: kolom yang berkaitan dengan butir di bawah dibuat `nullable` tanpa nilai bawaan dan tanpa `check` constraint, sehingga tabel tidak mengunci jawaban dosen. Rencana implementasi aturan tetap menunggu konfirmasi. Usulan dalam catatan konsultasi **bukan** keputusan dosen.

| ID | Pertanyaan | Mem-blok |
|---|---|---|
| Q01 | PG kompleks: exact match atau partial credit? | Algoritma grading otomatis |
| Q02 | Total bobot < 100: dinormalisasi atau tidak? | Perhitungan nilai akhir |
| Q03 | Berapa kali peserta boleh mencoba? | Kebijakan attempt |
| Q04 | Kapan hasil/rincian/kunci terlihat peserta? | Halaman hasil & publikasi |
| Q05 | Web, mobile, atau keduanya? (ditujukan ke Pak Fitrah) | Platform final & proctoring |
| Q06 | Format/ukuran/jumlah file jawaban | Validasi unggahan & kontrak API |
| Q07 | Koreksi soal setelah publikasi | Siklus publikasi/versi |
| Q08 | Event proctor wajib + konsekuensinya | Jenis event & dampaknya |
| Q09 | Perilaku keluar fullscreen | Status sesi |
| Q10 | Awal timer, akhir sesi, pengumpulan otomatis | Validasi server & expiry |
| Q11 | Opsi ikut diacak atau tidak; konsistensi resume | Penyajian soal |
| Q12 | **Pertanyaan migrasi (4 Des 2026, sumber: penulis skripsi):** bagaimana identitas dan kursus internal dipetakan ke struktur LMS saat migrasi kelak? | **Bukan penghalang fase pengujian**; dijawab setelah pengujian selesai dan perubahan LMS diizinkan |

**Sudah ada arahan** (sumber: bagian "Arahan dosen yang sudah ada" pada catatan konsultasi): keempat tipe soal, bobot per soal dengan total maksimal 100, timer, pengacakan soal, autosave tiap jawaban + lanjut attempt, proctoring dasar, dan soal tidak boleh diubah setelah publikasi (No. 9). UI belum menjadi fokus PRD awal. Semua turunan yang belum dijelaskan tetap **provisional**.

**Hubungan No. 9 dan Q07:** No. 9 memutuskan soal yang sudah dipublikasikan tidak boleh diubah; Q07 masih menanyakan bagaimana pengajar menangani kesalahan/versi baru. Keduanya tidak bertentangan — UI saat ini memilih read-only dan belum menyediakan mekanisme koreksi.

**Peran Pak Fitrah:** **Pak Fitrah adalah dosen pembimbing penulis.** Q05 (platform web/mobile) dalam catatan konsultasi ditujukan kepadanya. Sampai beliau menjawab, web-first tetap usulan penulis, bukan keputusan pembimbing.

---

## 7. Arsitektur dan batas integrasi

Peta alur user dan kontrak LMS produksi: [peta integrasi LMS–CBT — referensi migrasi aktif](peta-integrasi-lms-cbt.md). Ini analisis penulis, bukan persetujuan pembimbing; dipakai **setelah** pengujian internal selesai untuk memindahkan CBT ke LMS.

**Arsitektur fase pengujian — satu-satunya jalur:** `cbt-frontend` (UI) → `cbt-api` (REST API + basis data). Ini adalah **Pendekatan A**, dan satu-satunya jalur yang dibangun. **Tidak ada jalur alternatif melalui `lms-backend` (Pendekatan B dihapus).**

**Keputusan penulis (bukan dosen):**
- Web-first, UI di `cbt-frontend`, alur peserta + instruktur; masih usulan karena Q05 terbuka.
- **Pendekatan A (tunggal):** UI → `cbt-api` langsung lewat client kedua (`VITE_CBT_API_BASE_URL`) dengan ID contoh. Pendekatan B via `lms-backend` **tidak lagi dipakai**; pemetaan LMS dibahas sebagai migrasi di peta integrasi, bukan jalur yang dibangun sekarang.
- `cbt-api` satu-satunya sumber identitas pada fase pengujian: akun internal dengan token `cbt_token`; mode `lms` (`user_token`/`user_role`) hanya *seam* migrasi, **belum diaktifkan**. Klien menyimpan sesi di kunci `cbt_token`/`cbt_peran` dan memilih sumber token lewat `VITE_CBT_AUTH_MODE` (`internal` default; cabang `lms` tidak diuji).
- Mock adapter dipakai untuk data ujian sampai endpoint bisnis ada; state disimpan di `sessionStorage`. Identitas peserta/instruktur pada alur login berasal dari akun internal `cbt-api`, bukan ID contoh LMS.
- Tidak mengubah `lms-backend`, `lms-frontend`, `lms-mobile`, atau alur `link_cbt`/`token_cbt`/`nilai_cbt`.

**Urutan kerja fase pengujian (sebelum migrasi):**
1. Konfirmasi Q01–Q11 ke dosen pembimbing; catat sumber + tanggal. **Q12 bukan penghalang** — ia adalah pertanyaan migrasi.
2. Kunci kontrak API internal (Bab 7 PRD) dan jaga migration 10 entitas ERD tetap bebas dari keputusan yang belum diambil.
3. Implementasi endpoint bisnis + aturan BR-01…BR-14 yang tidak bergantung pada Q01–Q11; yang provisional ditunda.
4. Implementasi autentikasi internal (`cbt_token`) di `cbt-api`; mode `lms` tetap dinonaktifkan.
5. Ganti `cbtAdapter` dari mock ke HTTP; hapus jalur ID contoh.
6. Aktifkan halaman hasil/publikasi hasil bila Q04 sudah diputuskan.
7. Uji mesin internal di `cbt-api` + `cbt-frontend`; perbarui dokumentasi tiap langkah (CBT-R12).

**Setelah pengujian selesai (migrasi, di luar fase ini):** jawab Q12, minta izin perubahan LMS secara eksplisit, lalu ikuti urutan di [peta integrasi — referensi migrasi aktif](peta-integrasi-lms-cbt.md) §7. Tabel pemetaan field/token/format yang dipakai saat LMS diubah ada di [kontrak migrasi LMS](kontrak-migrasi-lms.md). Jalur `link_cbt`/`token_cbt`/`nilai_cbt` tetap dipertahankan sampai migrasi diizinkan.

---

## 8. Kriteria penyelesaian (PRD Bab 18)

PRD menargetkan mesin CBT internal yang dapat diuji secara terpisah melalui REST API `cbt-api` bersama klien `cbt-frontend`, **tanpa mengubah repositori LMS**. Targetnya: endpoint berfungsi, basis data dan relasi konsisten, proses bisnis tervalidasi, pengujian API, dokumentasi API, dan bukti *seam*/kontrak migrasi yang terdokumentasi.

**Realisasi saat ini:** dokumentasi, pengujian fondasi, skema fisik skeleton, dan autentikasi internal untuk pengujian terpenuhi; sebagian bukti *seam* migrasi sudah ada ([peta integrasi](peta-integrasi-lms-cbt.md), [kontrak migrasi](kontrak-migrasi-lms.md)); **endpoint bisnis masih belum** terpenuhi. Autentikasi internal dan UI demo tidak dapat dihitung sebagai pengganti kriteria endpoint bisnis. Integrasi LMS bukan target fase ini.

---

## 9. Status kebenaran dokumen

| Pernyataan | Benar? |
|---|---|
| CBT siap produksi | **Tidak** — data ujian mock, autentikasi internal baru untuk pengujian, endpoint bisnis belum ada |
| Klien CBT memakai sesi LMS (`user_token`/`user_role`) | **Tidak** — alur CBT memakai `cbt_token`/`cbt_peran`; cabang `VITE_CBT_AUTH_MODE=lms` hanya *seam* yang belum diaktifkan/diuji |
| Autentikasi CBT adalah autentikasi produksi | **Tidak** — akun dan token internal `cbt-api` hanya untuk pengujian terpisah sebelum migrasi |
| CBT internal menggantikan layanan eksternal pada fase pengujian | **Ya, sebagai arah** — fully internal, tanpa panggilan ke API CBT eksternal; diuji terpisah di `cbt-api` + `cbt-frontend` |
| UI menggantikan alur `link_cbt`/`token_cbt`/`nilai_cbt` | **Belum** — jalur lama tetap utuh; pemindahan ke LMS adalah pekerjaan migrasi setelah pengujian dan izin eksplisit |
| Fase pengujian mengubah repositori LMS | **Tidak** — `lms-backend`, `lms-frontend`, `lms-mobile` tidak disentuh |
| Semua fitur PRD sudah dibuat | **Tidak** — baru fondasi API + demo UI |
| Q01–Q11 sudah diputuskan dosen | **Tidak** — masih terbuka; usulan provisional, bukan keputusan Pak Fitrah |
| Q12 adalah penghalang fase pengujian | **Tidak** — sejak 4 Desember 2026 menjadi pertanyaan migrasi (sumber: penulis skripsi) |
| Skema fisik mengunci aturan Q01–Q11 | **Tidak** — kolom terkait nullable tanpa default; diuji oleh `CbtSchemaSkeletonTest` |
| Web sudah dikonfirmasi pembimbing | **Tidak** — web-first adalah keputusan penulis; Q05 masih menunggu konfirmasi |

---

## 10. Dokumen dan bukti terkait

- [Diagram cakupan](diagram-cakupan.html) — diregenerasi 4 Desember 2026: dua blok produk CBT internal (`cbt-api` + `cbt-frontend`) sebagai cakupan utama, LMS sebagai target migrasi bersaris putus-putus yang **belum diintegrasikan, menunggu pengujian**, serta zona layanan/API eksternal yang tidak dipakai. Versi [PNG](diagram-cakupan.png) dan [SVG](diagram-cakupan.svg).
- [PRD API CBT internal](../CBT-API.md) — kebutuhan, endpoint rancangan, aturan bisnis, Bab 17 dan Bab 18.
- [Matriks kebutuhan](cbt-requirements-matrix.md) — arahan pembimbing, Q01–Q11 terbuka, usulan provisional, dan Q12 sebagai pertanyaan migrasi.
- [Catatan konsultasi](pertanyaan-konfirmasi-dosen-pembimbing-cbt.md) — daftar topik konsultasi, termasuk No. 9; arahan 4 Desember 2026 di pembuka.
- [Lembar konsultasi satu halaman](lembar-konsultasi-cbt.md) — Q01–Q11 dengan ruang jawaban dan tanggal.
- [Desain antarmuka web](superpowers/specs/2026-11-25-cbt-web-ui-design.md) — keputusan arsitektur UI (Pendekatan A; Pendekatan B kini dihapus dari fase ini).
- [Rencana peserta](superpowers/plans/2026-11-25-cbt-web-ui-peserta.md) dan [rencana instruktur](superpowers/plans/2026-11-25-cbt-web-ui-instruktur.md).
- [Catatan skripsi](cbt-ui-catatan-skripsi.md) — ringkasan, batas, bukti verifikasi, perubahan arah 4 Des 2026, dan [lampiran tampilan](screenshots/).
- [Bukti verifikasi](bukti-verifikasi-cbt-ui.md) — laporan uji/build/skenario browser.
- [Uji E2E browser](e2e-browser-28-11-2026.md) — 24 skenario peserta/instruktur, semua lulus.
- [Peta integrasi LMS–CBT](peta-integrasi-lms-cbt.md) — **referensi migrasi aktif**; dipakai setelah pengujian untuk memindahkan CBT internal ke LMS, bukan keputusan pembimbing.
- [Kontrak migrasi LMS](kontrak-migrasi-lms.md) — tabel pemetaan internal → LMS dan urutan perubahan LMS kelak; analisis penulis, bukan keputusan pembimbing.
- [README frontend](../README.md) — cara menjalankan.
