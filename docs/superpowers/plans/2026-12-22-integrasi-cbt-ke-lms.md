# Integrasi CBT Internal ke LMS U-Cademy Implementation Plan

> **Status: superseded (22 Desember 2026).** Arah produk terbaru adalah platform kursus online mandiri, bukan layanan kampus. Jangan jalankan fase migrasi LMS atau buka PR ke repo LMS berdasarkan rencana ini kecuali pemilik memintanya secara eksplisit. Dokumen dipertahankan sebagai catatan historis.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Memindahkan mesin CBT internal (`cbt-api` + `cbt-frontend`) ke LMS produksi secara bertahap, tanpa merusak alur lama `link_cbt` / `token_cbt` / `nilai_cbt`.

**Architecture:** Mesin CBT tetap di `cbt-api`; `lms-backend` menjadi adapter peluncur ujian bertanda tangan dan jembatan nilai; `lms-frontend` menjadi pintu masuk peserta/instruktur; `cbt-frontend` mengganti mock adapter dengan klien HTTP. Setiap repo mendapat branch dan PR sendiri, dirilis di belakang flag, dengan alur lama tetap aktif sampai uji penuh lulus.

**Tech Stack:** Laravel 13 / PHP 8.3 / Sanctum / SQLite (CBT) dan basis data LMS; React 19 + Vite; Expo / React Native untuk mobile.

**Spec:** [kontrak migrasi LMS](../../kontrak-migrasi-lms.md) · [peta integrasi](../../peta-integrasi-lms-cbt.md) · [PRD CBT](../../../CBT-API.md) · [matriks kebutuhan](../../cbt-requirements-matrix.md)

## Global Constraints

- Alur lama `link_cbt` / `token_cbt` / `nilai_cbt` **tetap berfungsi** selama migrasi; jangan menghapus atau menimpanya sebelum rollback tidak lagi dibutuhkan.
- Satu PR = satu repo. Jangan menggabungkan perubahan `lms-backend`, `lms-frontend`, dan CBT dalam satu PR.
- Endpoint baru `cbt-api` memakai `app/Traits/ApiResponse.php`, Form Request, throttle, UUID, dan CORS yang jelas.
- Setiap rute production wajib punya pemeriksaan **peran dan kepemilikan**; jangan meniru `POST /nilai-cbt` lama yang menerima token Sanctum mana pun.
- Token tidak boleh berada di query string atau log. Peluncuran memakai URL bertanda tangan dan berkedaluwarsa.
- Jangan mengunci aturan Q01–Q11 di kode. Kolom terkait tetap `nullable` sampai keputusan dicatat dengan sumber dan tanggal.
- `lms-frontend/package.json` dan `package-lock.json` memiliki perubahan lokal pemilik (`overrides.uuid`); jangan menimpanya.
- Jangan menyentuh `lms-mobile` kecuali Q05 memilih mobile dan pemilik memintanya.
- Mode `lms` di `cbt-frontend` hanya diaktifkan setelah Q12 dikonfirmasi dan izin perubahan LMS diberikan.
- Redaksi publik repo CBT tetap netral dan posisinya sebagai proyek internal U-Cademy.

## Review Focus

- **Kebocoran token:** URL launch lama menaruh `token_cbt` di query string; rute baru harus bertanda tangan, berkedaluwarsa, dan tidak dicatat di log.
- **Bypass peran/kepemilikan:** peserta harus hanya bisa melanjutkan attempt miliknya; dosen hanya tugas/kursus miliknya; mahasiswa tidak boleh memakai rute dosen.
- **Sync nilai ganda:** `POST` nilai bisa dipanggil ulang; upsert pada `(id_tugas, id_peserta)` harus idempotent dan hanya menerima hasil final.
- **Zona waktu dan expiry:** batas waktu ujian dihitung server, bukan dari jam browser; attempt kedaluwarsa tidak boleh menerima jawaban baru.
- **Kompatibilitas konsumen lama:** dashboard, sertifikat, dan halaman progress LMS membaca `nilai_cbt`; jangan mengubah bentuk data lama.
- **Ketahanan reload:** autosave/resume harus tetap benar ketika sesi LMS aktif bersamaan dengan token CBT internal.

---

## Kondisi Awal (22 Desember 2026)

- `cbt-api` baru memiliki `GET /api/health` dan auth internal `/register`, `/login`, `/logout`, `/me`; belum ada endpoint bisnis ujian.
- `cbt-frontend` memakai `mockAdapter` untuk data ujian; hanya login yang memanggil `cbt-api`.
- `VITE_CBT_AUTH_MODE=lms` belum aktif/diuji.
- `lms-backend` masih memakai alur peluncuran lama dan `POST /nilai-cbt` tanpa cek peran/kepemilikan.
- `lms-frontend` web hanya untuk `admin`/`dosen`; peserta diarahkan ke aplikasi mobile.
- Karena itu **PR production belum bisa dibuka hari ini**. Urutan di bawah menunjukkan gate dan repo target tiap PR.

## Peta Fase, Branch, dan PR

| Fase | Isi | Repo dan branch | PR target | Gate |
|---|---|---|---|---|
| 0 | Kunci keputusan dan kontrak | `cbt-frontend` / `docs/cbt-keputusan-migrasi` | Dokumentasi hanya; tanpa PR kode | Q01–Q12 dikonfirmasi |
| 1 | Mesin ujian | `cbt-api` / `feat/cbt-exam-engine` | PR ke `cbt-api` | Fase 0 selesai |
| 2 | Adapter HTTP UI | `cbt-frontend` / `feat/cbt-http-adapter` | PR ke `cbt-frontend` | Kontrak OpenAPI Fase 1 beku |
| 3 | Auth dan launch bridge | `lms-backend` / `feat/cbt-launch-bridge` | PR ke `lms-backend` | Fase 1–2 teruji dengan fake gateway |
| 4 | Jembatan nilai | `lms-backend` / `feat/cbt-score-bridge` | PR ke `lms-backend` | Fase 3 lulus uji |
| 5 | Entry UI LMS | `lms-frontend` / `feat/cbt-entry` | PR ke `lms-frontend` | Q05/Q12 dikonfirmasi |
| 6 | Uji penuh dan rollout | branch uji per repo | PR verifikasi | Fase 1–5 terpasang di staging |
| 7 | Mobile | `lms-mobile` / `feat/cbt-entry` | PR ke `lms-mobile` | Hanya bila Q05 memilih mobile |

**Target PR production pertama:** dua PR terpisah, bukan satu PR gabungan:
- `lms-backend` dari branch `feat/cbt-launch-bridge` ke `main`.
- `lms-frontend` dari branch `feat/cbt-entry` ke `main`.

Keduanya hanya dibuka setelah Fase 0–2 selesai dan kontrak API beku. Branch dibuat dari `main` terbaru masing-masing repo; perubahan lokal pemilik di `lms-frontend` (`overrides.uuid`) dipertahankan atau disimpan diff-nya lebih dulu.

---

## Fase 0: Kunci Keputusan dan Kontrak

**Files:**
- Modify: `docs/cbt-requirements-matrix.md`
- Modify: `CBT-API.md` Bab 17
- Modify: `docs/kontrak-migrasi-lms.md`
- Modify: `docs/peta-integrasi-lms-cbt.md`
- Modify: `AGENTS.md`, `CLAUDE.md` bila aturan kerja berubah
- Regenerate if scope changes: `docs/diagram-cakupan.html`, `.svg`, `.png`

- [ ] **Step 1: Kumpulkan jawaban Q01–Q11 dan keputusan Q12**

Catat jawaban Pak Fitrah per butir. Bila belum ada, tulis `terbuka` dan hentikan fase ini. Jangan mengisi nilai atas nama beliau.

- [ ] **Step 2: Catat sumber dan tanggal setiap keputusan**

Tambahkan baris `Sumber` dan `Tanggal` di matriks untuk tiap butir yang berubah dari `terbuka`.

- [ ] **Step 3: Kunci pemetaan Q12**

Putuskan `courses.id` → `id_mk` **atau** `id_jadwal` (satu saja), relasi `assessments.id` → `id_tugas`, dan apakah validasi token LMS langsung ke `cbt-api` atau lewat gateway. Perbarui tabel di `docs/kontrak-migrasi-lms.md`.

- [ ] **Step 4: Perbarui PRD dan peta**

Perbarui `CBT-API.md` Bab 17 dan `docs/peta-integrasi-lms-cbt.md` §7–§8 agar tidak ada usulan lama yang terbaca sebagai keputusan.

- [ ] **Step 5: Perbarui diagram hanya bila cakupan berubah**

Regenerasi dengan skill `diagram-design`; ukuran PNG final 1280×720.

- [ ] **Step 6: Verifikasi dan commit**

```bash
cd cbt-frontend
grep -rn "Q0[1-9]\|Q1[0-2]" docs/cbt-requirements-matrix.md | head
git add docs CBT-API.md AGENTS.md CLAUDE.md
git commit -m "docs(cbt): lock migration decisions and contract"
```

**Exit criteria:** setiap butir yang dipakai Fase 1 punya keputusan, sumber, dan tanggal; tidak ada nilai karangan.

### Checklist Keputusan Fase 0

Isi kolom keputusan **hanya** dari konfirmasi Pak Fitrah atau pemilik repo. Usulan provisional di matriks tidak boleh mengisi kolom ini.

| ID | Keputusan minimum | Menentukan | Status | Sumber | Tanggal |
|---|---|---|---|---|---|
| Q01 | Algoritma penilaian PG banyak jawaban (exact atau partial, dan cara salah memengaruhi nilai) | Fase 1, 2 | terbuka | | |
| Q02 | Perlakuan nilai bila total bobot < 100 (poin atau normalisasi) | Fase 1, 4 | terbuka | | |
| Q03 | Jumlah attempt per peserta | Fase 1, 2 | terbuka | | |
| Q04 | Kapan hasil, nilai per soal, umpan balik, dan kunci jawaban boleh terlihat | Fase 1, 2, 5 | terbuka | | |
| Q05 | Platform peserta: web, mobile, atau keduanya | Fase 5, 7 | terbuka | | |
| Q06 | Format, ukuran maksimum, dan jumlah berkas jawaban | Fase 1, 2 | terbuka | | |
| Q07 | Cara mengoreksi/menarik/mengganti soal yang sudah diterbitkan | Fase 1 | terbuka | | |
| Q08 | Event proctoring yang dicatat dan apakah memengaruhi attempt | Fase 1, 2 | terbuka | | |
| Q09 | Konsekuensi keluar layar penuh | Fase 1, 2 | terbuka | | |
| Q10 | Mulai timer, perilaku saat habis, dan hubungan jadwal vs durasi | Fase 1, 2, 6 | terbuka | | |
| Q11 | Pengacakan soal/opsi dan cara urutan dipertahankan saat resume | Fase 1, 2 | terbuka | | |
| Q12 | Pemetaan `id_mk`/`id_jadwal`, `id_tugas`, identitas, dan cara validasi token LMS | Fase 0, 3, 5 | terbuka | | |

Setiap baris yang berubah dari `terbuka` wajib disalin ke matriks kebutuhan, PRD Bab 17, dan kontrak migrasi pada perubahan yang sama.

---

## Fase 1: Mesin Ujian di `cbt-api`

**Repo:** `cbt-api` · **Branch:** `feat/cbt-exam-engine`

Fase ini adalah subsystem besar; rincian task TDD ditulis sebagai plan terpisah saat Fase 0 selesai. Kontrak dan urutan deliverable:

**Files:**
- `routes/api.php`
- `app/Http/Controllers/Api/Cbt/*`
- `app/Http/Requests/Cbt/*`
- `app/Http/Resources/Cbt/*`
- `app/Models/*` (model CBT yang sudah ada)
- `database/migrations/*` (hanya bila keputusan memerlukan kolom baru)
- `tests/Feature/Cbt/*`
- `docs/openapi.yaml`, `docs/postman/*`

**Interfaces (kontrak yang harus beku sebelum Fase 2):**
- `GET /api/assessments` · `POST /api/assessments` · `GET /api/assessments/{id}` · `PUT /api/assessments/{id}` · `POST /api/assessments/{id}/publish`
- `GET /api/assessments/{id}/questions` · `POST /api/assessments/{id}/questions`
- `POST /api/attempts` · `GET /api/attempts/{id}` · `PATCH /api/attempts/{id}/answers/{questionId}` · `POST /api/attempts/{id}/submit`
- `GET /api/attempts/{id}/result` (hanya bila Q04 mengizinkan)
- `POST /api/proctor-events` (hanya bila Q08/Q09 mengizinkan)
- Semua respons memakai `ApiResponse`; semua rute memakai `auth:sanctum` + middleware peran.

- [ ] **Step 1: Tulis OpenAPI dan matriks otorisasi**

Daftar setiap endpoint, peran yang diizinkan, aturan kepemilikan, kode error, dan bentuk respons. Tulis test kontrak sebelum controller.

- [ ] **Step 2: Implementasi pengelolaan ujian dan soal**

Termasuk validasi total bobot ≤ 100 dan larangan mengubah soal yang sudah diterbitkan. Test: bobot 101 ditolak, soal terbit tidak bisa diedit, peran peserta ditolak 403.

- [ ] **Step 3: Implementasi attempt, autosave, dan submit**

Termasuk server-side deadline, pengacakan bila Q07 diputuskan, dan penolakan jawaban setelah submit/expired. Test: reload melanjutkan attempt; jawaban setelah deadline ditolak; attempt milik orang lain 403.

- [ ] **Step 4: Implementasi penilaian dan hasil**

Sesuai Q02–Q04 yang sudah dikunci. Test: nilai final hanya muncul setelah `finalized_at`.

- [ ] **Step 5: Jalankan gate lokal**

```bash
./scripts/verify-local.sh
```

- [ ] **Step 6: Commit dan PR**

```bash
git switch -c feat/cbt-exam-engine
git push -u origin feat/cbt-exam-engine
gh pr create --repo irgifebry/cbt-api --base main --head feat/cbt-exam-engine
```

**Exit criteria:** OpenAPI terkunci, seluruh test lulus, dan endpoint bisa dipanggil dari Postman dengan akun internal.

---

## Fase 2: Adapter HTTP di `cbt-frontend`

**Repo:** `cbt-frontend` · **Branch:** `feat/cbt-http-adapter`

**Files:**
- Modify: `src/services/cbt/index.js`
- Create: `src/services/cbt/httpAdapter.js`
- Create: `src/services/cbt/httpAdapter.test.js`
- Modify: `src/config/cbtApi.js`
- Modify: `src/lib/otorisasiCbt.js` and tests only if role mapping changes
- Modify: `src/lib/sesiCbt.js` and tests only if the `lms` seam is activated

**Interfaces:**
- Consumes: OpenAPI Fase 1.
- Produces: `cbtAdapter` dengan fungsi yang sama seperti `mockAdapter`; `httpAdapter` dipilih lewat `VITE_CBT_ADAPTER=http|mock`.

- [ ] **Step 1: Tulis test adapter terhadap fake HTTP**

Pastikan setiap fungsi memanggil path dan metode yang benar, memetakan error lewat `mapCbtError`, dan tidak mengubah bentuk data yang dipakai UI.

- [ ] **Step 2: Implementasi `httpAdapter`**

Jangan mengubah pemanggil UI. Mock tetap default sampai keputusan rollout.

- [ ] **Step 3: Uji seam `lms` hanya bila Q12 mengizinkan**

`VITE_CBT_AUTH_MODE=lms` membaca `user_token`/`user_role`, memasang Bearer, dan menyamakan guard `Dosen`/`Mahasiswa`. Jangan mengubah `src/config/api.js`.

- [ ] **Step 4: Jalankan gate**

```bash
node --test src/lib/*.test.js src/services/cbt/*.test.js
npm run build
npx eslint src/services/cbt src/config/cbtApi.js
```

- [ ] **Step 5: Commit dan PR**

```bash
git switch -c feat/cbt-http-adapter
git push -u origin feat/cbt-http-adapter
gh pr create --repo irgifebry/cbt-frontend --base main --head feat/cbt-http-adapter
```

**Exit criteria:** UI tetap berjalan dengan mock; mode HTTP lulus test kontrak; tidak ada aturan Q-dependent baru di UI.

---

## Fase 3: Auth dan Launch Bridge di `lms-backend`

**Repo:** `lms-backend` · **Branch:** `feat/cbt-launch-bridge`

**Files:**
- Modify: `routes/api.php` (tambah grup rute baru; jangan ubah rute lama)
- Modify: `app/Http/Controllers/Api/TugasController.php` (`getLaunchUrl`)
- Modify: `app/Models/Tugas.php` (jangan hapus `getLaunchUrl` lama)
- Create: `app/Http/Controllers/Api/CbtLaunchController.php`
- Create: `app/Http/Requests/Cbt/*`
- Create: `app/Services/Cbt/*`
- Create: `database/migrations/*` untuk kolom UUID relasi baru
- Create: `tests/Feature/Cbt/*`

**Interfaces:**
- Consumes: `id_tugas`, `id_peserta`, `id_user`, peran `Dosen|Mahasiswa`.
- Produces: `POST /api/cbt/launch` → `{url}` bertanda tangan; `external_references` di `cbt-api` menerjemahkan `id_tugas`/`id_peserta`.

- [ ] **Step 1: Tulis test otorisasi launch**

Kasus: peserta lain 403, dosen bukan pemilik tugas 403, tugas tanpa CBT 422, tugas CBT valid 200.

- [ ] **Step 2: Tambah relasi tugas → assessment CBT**

Kolom UUID baru yang nullable, **bukan** `course_id`. Migration harus reversible dan tidak mengubah data lama.

- [ ] **Step 3: Implementasi URL bertanda tangan dan berkedaluwarsa**

Gunakan `URL::temporarySignedRoute` atau setara menuju pintu masuk CBT. Jangan menaruh token di query string. Log hanya ID, bukan URL lengkap.

- [ ] **Step 4: Pertahankan rute lama**

`GET /tugas/{id}/launch/{id_peserta}` tetap berfungsi untuk tugas yang hanya punya `link_cbt` + `token_cbt`.

- [ ] **Step 5: Uji dan gate**

```bash
php artisan test --filter=Cbt
php artisan test
```

- [ ] **Step 6: Commit dan PR**

```bash
git switch -c feat/cbt-launch-bridge
git push -u origin feat/cbt-launch-bridge
gh pr create --repo hafidzarifff/lms-backend --base main --head feat/cbt-launch-bridge
```

**Exit criteria:** rute baru teruji; rute lama tetap lulus test yang sudah ada; tidak ada token di URL log.

---

## Fase 4: Jembatan Nilai di `lms-backend`

**Repo:** `lms-backend` · **Branch:** `feat/cbt-score-bridge`

**Files:**
- Modify: `routes/api.php`
- Create: `app/Http/Controllers/Api/CbtScoreController.php`
- Create: `app/Http/Requests/Cbt/StoreCbtScoreRequest.php`
- Create: `app/Services/Cbt/ScoreSyncService.php`
- Create: `tests/Feature/Cbt/ScoreSyncTest.php`

**Interfaces:**
- Consumes: `exam_results.final_score` yang sudah final dari `cbt-api`.
- Produces: payload LMS `{id_tugas, id_peserta, nilai}` dengan upsert pada `(id_tugas, id_peserta)`.

- [ ] **Step 1: Tulis test peran, kepemilikan, dan idempotensi**

Kasus: mahasiswa ditolak, dosen bukan pemilik ditolak, hasil belum final ditolak, kiriman ganda menghasilkan satu baris dengan nilai terbaru.

- [ ] **Step 2: Implementasi service sync**

Hanya hasil final; nilai 0–100; terjemahkan ID via `external_references`; jangan mengubah konsumen `nilai_cbt` lama.

- [ ] **Step 3: Uji alur lama**

Pastikan `GET /nilai-cbt/peserta/{id}` dan halaman progress/sertifikat tetap membaca data yang sama.

- [ ] **Step 4: Commit dan PR**

```bash
git switch -c feat/cbt-score-bridge
git push -u origin feat/cbt-score-bridge
gh pr create --repo hafidzarifff/lms-backend --base main --head feat/cbt-score-bridge
```

**Exit criteria:** tidak ada penulisan nilai tanpa cek peran/kepemilikan; data lama tetap terbaca.

---

## Fase 5: Entry UI di `lms-frontend`

**Repo:** `lms-frontend` · **Branch:** `feat/cbt-entry`

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/dosen/TugasModal.jsx`
- Modify: `src/services/tugasService.js`
- Create: `src/pages/cbt/*`
- Create: `src/services/cbt/*`

- [ ] **Step 1: Pastikan perubahan lokal pemilik dipertahankan**

Periksa `git status`; jangan menimpa `package.json`/`package-lock.json`. Bila perlu, simpan diff-nya dulu.

- [ ] **Step 2: Tambah tombol launch bertanda tangan untuk dosen**

UI memanggil `POST /cbt/launch`, bukan menyusun URL sendiri.

- [ ] **Step 3: Tambah jalur masuk peserta hanya bila Q05 memilih web**

Jangan membuka rute peserta bila keputusan belum ada. Bila ada, gunakan guard peran yang sama dengan LMS.

- [ ] **Step 4: Uji build dan lint ter-scoped**

```bash
npm run build
npx eslint src/pages/cbt src/services/cbt
```

- [ ] **Step 5: Commit dan PR**

```bash
git switch -c feat/cbt-entry
git push -u origin feat/cbt-entry
gh pr create --repo mrifaalfadli-22/lms-frontend --base main --head feat/cbt-entry
```

**Exit criteria:** UI lama tetap berjalan; entry CBT hanya muncul untuk pengguna yang berhak; tidak ada token di state URL.

---

## Fase 6: Uji Penuh dan Rollout

- [ ] **Step 1: Jalankan alur penuh di staging**

login → enrollment → klik tugas → launch → attempt → autosave → submit → penilaian → sync nilai → dashboard/sertifikat.

- [ ] **Step 2: Uji kegagalan**

API CBT mati, token kedaluwarsa, attempt ganda, unggah gagal, peserta lain mencoba attempt yang sama.

- [ ] **Step 3: Siapkan rollback**

Flag fitur `cbt_internal_enabled`; bila mati, `link_cbt` + `token_cbt` lama tetap dipakai.

- [ ] **Step 4: Perbarui dokumentasi dan screenshot**

README, matriks, cakupan, bukti verifikasi, dan lampiran tampilan.

- [ ] **Step 5: Rollout bertahap**

Aktifkan untuk satu kelas uji, evaluasi, lalu perluas. Jangan hapus alur lama sampai pemilik menyetujui.

---

## Fase 7: Mobile (hanya bila Q05 memilih mobile)

**Repo:** `lms-mobile` · **Branch:** `feat/cbt-entry`

- [ ] Baca `lms-mobile/AGENTS.md` dan dokumentasi Expo SDK v56 yang relevan sebelum menulis kode.
- [ ] Tambah entry CBT dengan guard peran dan launch bertanda tangan.
- [ ] Uji di perangkat/emulator, lalu buka PR ke `mrifaalfadli-22/lms-mobile`.

---

## Self-Review

- **Spec coverage:** kontrak migrasi §2 (auth adapter, launch, nilai, UI peserta, uji penuh) dipetakan ke Fase 3–6; peta §7 dipetakan ke Fase 0–6; Fase 1–2 menutup prasyarat mesin dan adapter.
- **Gate:** tidak ada PR production yang dibuka sebelum Fase 0 dan kontrak Fase 1 selesai.
- **Type consistency:** nama endpoint, payload `{id_tugas, id_peserta, nilai}`, dan kunci `external_references` mengikuti dokumen kontrak.
- **Review focus:** setiap risiko punya fase yang mengujinya.
- **Proportion:** rincian TDD per subsystem ditulis sebagai plan terpisah saat gate-nya terbuka; dokumen ini menjaga urutan dan batas PR.
