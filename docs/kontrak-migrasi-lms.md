# Kontrak Migrasi CBT Internal ke LMS U-Cademy

**Tanggal:** 4 Desember 2026
**Status:** Analisis teknis penulis untuk keperluan migrasi — **bukan keputusan pembimbing**. Dipakai **setelah** pengujian internal selesai dan perubahan LMS diminta serta diizinkan secara eksplisit. Dokumen ini **tidak mengubah** `lms-backend/`, `lms-frontend/`, atau `lms-mobile/` pada fase pengujian.
**Sumber:** [peta integrasi LMS–CBT — referensi migrasi aktif](peta-integrasi-lms-cbt.md) (audit alur/kontrak produksi) dan desain Bab 8.2–8.5 (`docs/superpowers/specs/2026-12-04-cbt-independen-design.md` di workspace).
**Pemilik arah:** Irgi Febryansyah, penulis skripsi. **Pak Fitrah tetap dosen pembimbing.** Q01–Q11 tetap terbuka; seluruh usulannya **provisional, bukan keputusan beliau**. **Q12 adalah pertanyaan migrasi**, bukan penghalang fase pengujian.

Dokumen ini menjawab: *"Field, token, dan format respons apa yang harus diterjemahkan adapter LMS kelak, dan dalam urutan apa LMS diubah?"* Ia melengkapi peta integrasi dengan tabel pemetaan yang dipakai saat LMS akhirnya diubah — bukan kontrak yang dijalankan sekarang.

---

## 1. Tabel pemetaan internal → LMS

Pemetaan inti, verbatim: `instruktur→Dosen`, `peserta→Mahasiswa`; `users.id` → `id_user`/`id_mahasiswa` melalui `external_references`; `courses.id` → `id_mk` atau `id_jadwal` (belum diputus); `assessments.id` → `id_tugas`; `exam_results.final_score` → payload `nilai_cbt`; token `cbt_token` → `user_token`; format respons `ApiResponse` → format LMS yang masih campur.

| Internal (`cbt-api` / `cbt-frontend`) | LMS produksi | Seam dan catatan (sumber) |
|---|---|---|
| Peran `instruktur` | `Dosen` | Mode `internal` memakai `instruktur`/`peserta`; mode `lms` memakai enum `Admin\|Dosen\|Mahasiswa`. `Admin` tidak punya padanan internal dan tetap menjadi peran LMS. (Desain §8.2; peta §2.1) |
| Peran `peserta` | `Mahasiswa` | Peserta LMS saat ini berada di mobile dan web mengarahkan `mahasiswa` ke `/mobile-only`; bila Q05 memilih web, jalur masuk peserta perlu dibuat. (Desain §8.2; peta §1, §2.2) |
| `users.id` | `id_user` / `id_mahasiswa` | Melalui `external_references`: `entity_type=user`, `external_system=lms`, `entity_id=users.id`, `external_id=id_user`/`id_mahasiswa`. Simpan UUID LMS, bukan ID contoh. (Desain §8.3; peta §4) |
| `courses.id` | `id_mk` atau `id_jadwal` (**belum diputus**) | Melalui `external_references` (`entity_type=course`); `assessments.course_id` tetap string nullable. Pilih salah satu referensi — jangan mengisi keduanya tanpa aturan. Termasuk pertanyaan Q12. (Desain §8.3, §8.4; peta §4) |
| `assessments.id` | `id_tugas` | Melalui `external_references` (`entity_type=assessment`). **Jangan** memakai `assessments.course_id` sebagai `id_tugas`. Tugas LMS lama memiliki `link_cbt` + `token_cbt`. (Desain §8.4; peta §3) |
| `exam_results.final_score` | Payload `nilai_cbt` | Payload LMS `{id_tugas, id_peserta, nilai}`, nilai 0–100, upsert pada `(id_tugas, id_peserta)`. Kirim hanya dari hasil yang sudah `finalized_at`; visibilitas hasil mengikuti Q04 yang masih terbuka. `id_tugas`/`id_peserta` diterjemahkan lewat `external_references`. (Desain §8.5; peta §2.3, §4) |
| Token `cbt_token` | `user_token` | Mode `lms` (**seam, belum aktif**) membaca `user_token`/`user_role` LMS dan mengirim Bearer lewat `VITE_CBT_AUTH_MODE=lms`. `cbt_token` adalah token internal fase pengujian dan **bukan** `token_cbt` 6 karakter lama. (Desain §8.2; peta §6) |
| Format respons `ApiResponse` | Format LMS yang masih campur | `cbt-api` memakai envelope seragam `app/Traits/ApiResponse.php`; LMS mencampur `status`/`success`/paginator mentah. Adapter LMS yang menerjemahkan; kontrak baru tetap `ApiResponse`, jangan meniru format campuran. (Peta §5, §6) |

`external_references` adalah tabel *seam*: `id`, `entity_type` (`assessment|attempt|user|course`), `entity_id`, `external_system` (`lms`), `external_id`, dan timestamp. Tabel ini belum dipakai endpoint mana pun dan tidak mengubah kolom inti. Kolom inti yang terkait Q01–Q11 sengaja `nullable` tanpa nilai bawaan agar tidak mengunci keputusan dosen. (Desain §8.3, §9)

---

## 2. Urutan perubahan LMS kelak

**Tidak dijalankan sekarang.** Prasyarat sebelum urutan ini dimulai: jawab Q12 dan catat sumber tanggalnya; putuskan Q05 bila platform peserta adalah web; lalu minta izin perubahan LMS secara eksplisit. Jangan menyentuh repo LMS sebelum izin tersebut ada. Rincian diambil dari [peta integrasi](peta-integrasi-lms-cbt.md) §7 dan desain §8.2–§8.5.

1. **auth adapter** — Di `cbt-api`, tambahkan autentikasi/otorisasi sesuai keputusan; gunakan `ApiResponse`, Form Request, throttle, UUID, dan CORS. Di `cbt-frontend`, aktifkan mode `lms` lewat `VITE_CBT_AUTH_MODE=lms` **hanya** setelah diizinkan: baca `user_token`/`user_role`, pasang interceptor Bearer di `src/config/cbtApi.js`, dan samakan guard peran dengan `Dosen`/`Mahasiswa`. Klien lama `src/config/api.js` tetap tidak diubah. Mekanisme validasi token LMS (langsung oleh `cbt-api` atau lewat gateway) masih diserahkan kepada keputusan migrasi.
2. **route launch** — Ganti `GET /tugas/{id}/launch/{id_peserta}` yang menyusun URL dari `link_cbt` + `token_cbt` 6 karakter dengan permintaan **launch URL bertanda tangan/berkedaluwarsa** ke `cbt-api`. Terjemahkan `id_tugas`/`id_peserta` lewat `external_references`; jangan menaruh token di query string dan jangan memakai `token_cbt` lama sebagai kunci akses.
3. **route nilai** — Jembatan `POST /nilai-cbt`: tulis `{id_tugas, id_peserta, nilai}` dari `exam_results.final_score` yang sudah `finalized_at`, dengan pemeriksaan peran/kepemilikan dan idempotensi (upsert pada pasangan `(id_tugas, id_peserta)`). Pertahankan konsumen lama agar tidak merusak alur yang sudah ada.
4. **UI peserta** — Sediakan jalur masuk peserta bila Q05 memilih web (web LMS saat ini menolak `mahasiswa`); samakan alur tugas/attempt dengan kontrak baru. Ganti `cbtAdapter` dari mock ke HTTP, aktifkan halaman hasil/publikasi hanya bila Q04 diputuskan, dan jangan menambah peringatan/penalti proctoring sebelum Q08/Q09 diputuskan.
5. **uji penuh** — Uji alur login → enrollment → klik tugas → attempt → autosave → submit → penilaian → sync nilai → dashboard/sertifikat. Perbarui dokumentasi di setiap langkah (CBT-R12) dan pastikan `link_cbt`/`token_cbt`/`nilai_cbt` lama tetap berfungsi selama transisi.

---

## 3. Yang tidak berubah

- `lms-backend/`, `lms-frontend/`, dan `lms-mobile/` tidak disentuh pada fase pengujian; kontrak ini baru dipakai setelah izin eksplisit.
- Alur lama `link_cbt` / `token_cbt` / `nilai_cbt` dipertahankan sebagai **acuan migrasi**, bukan dihapus atau ditimpa.
- Q01–Q11 tetap terbuka dan provisional; tidak ada aturan yang dikunci atas nama Pak Fitrah. Pilihan `id_mk` atau `id_jadwal` dan detail identitas/kursus tetap menjadi Q12.
- `cbt-api` tetap satu-satunya sumber identitas pada fase pengujian (akun internal, `cbt_token`); mode `lms` hanya *seam* yang belum diaktifkan.

---

## 4. Dokumen terkait

- [Peta integrasi LMS–CBT](peta-integrasi-lms-cbt.md) — **referensi migrasi aktif**; analisis penulis, bukan keputusan pembimbing.
- `cbt-frontend/docs/cakupan-seluruh-cbt.md` — cakupan kanonik dan status implementasi.
- `docs/superpowers/specs/2026-12-04-cbt-independen-design.md` (workspace) — desain Bab 8.2–8.5 yang menjadi sumber seam.
- `docs/cbt-requirements-matrix.md` — status Q01–Q11 dan Q12 sebagai pertanyaan migrasi, serta arahan pembimbing.
- `CBT-API.md` — PRD CBT internal, Bab 7 (kontrak), Bab 17 (keputusan terbuka), Bab 18 (kriteria).
