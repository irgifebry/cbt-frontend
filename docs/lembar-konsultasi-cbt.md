# Lembar Konsultasi CBT U-Cademy — 1 Halaman

**Nama:** __________________________  **Tanggal:** ______________  **Dosen pembimbing:** Pak Fitrah

> **Catatan:** Pertanyaan di bawah memakai bahasa sehari-hari. Jawaban dosen ditulis di kolom *Jawaban / catatan* beserta tanggalnya. Usulan penulis tidak ditampilkan di lembar ini agar tidak tercampur dengan jawaban.

**Perubahan arah — 4 Desember 2026:** proyek ini sekarang membangun **CBT internal pengganti layanan/API CBT eksternal** yang diuji terpisah di `cbt-api` + `cbt-frontend`, tanpa mengubah `lms-backend`/`lms-frontend`/`lms-mobile`. Butir 12 lama (login/enrollment LMS masuk lingkup proyek) **tidak lagi diajukan** dan diubah menjadi pertanyaan migrasi, bukan penghalang fase pengujian. Q01–Q11 tetap terbuka. Sumber perubahan arah: Irgi Febryansyah (pengembang); Pak Fitrah tetap dosen pembimbing.

**Sudah diarahkan sebelumnya** (tidak perlu diputus ulang): empat tipe soal (pilihan tunggal, pilihan ganda, esai, unggah dokumen); bobot ditentukan pengajar dengan total maksimal 100; ujian memiliki pengaturan waktu; urutan soal diacak; jawaban disimpan otomatis tiap diisi dan pengerjaan dapat dilanjutkan; pemantauan dasar saat ujian; soal yang sudah dipublikasikan tidak diubah.

| Q | Pertanyaan | Jawaban / catatan dosen | Tgl |
|---|---|---|---|
| Q01 | Kalau soal pilihan ganda punya lebih dari satu jawaban benar, bagaimana menilainya? Hanya benar jika semua pilihan tepat (satu salah → nilai soal itu 0), atau diberi nilai sebagian? | | |
| Q02 | Kalau total bobot soal belum mencapai 100, nilai akhir dihitung apa adanya (jumlah poin) atau disesuaikan ke skala 100? | | |
| Q03 | Peserta boleh mengerjakan ujian berapa kali? | | |
| Q04 | Setelah selesai, kapan peserta boleh melihat hasil? Apakah boleh melihat nilai per soal, catatan, atau kunci jawaban? | | |
| Q05 | Peserta mengerjakan lewat web, HP, atau dua-duanya? | | |
| Q06 | Untuk jawaban berupa unggahan: boleh format apa, maksimal berapa besar, dan berapa berkas per soal? | | |
| Q07 | Kalau soal sudah diterbitkan tapi ternyata ada kesalahan, apa yang boleh dilakukan pengajar? Menarik ujiannya, membatalkannya, atau menerbitkan versi perbaikan sebagai ujian baru? | | |
| Q08 | Selama ujian, kejadian apa yang perlu dicatat? Misalnya pindah tab, keluar layar penuh, atau jendela ujian kehilangan fokus. Apakah kejadian itu hanya dicatat atau bisa memengaruhi status ujian peserta? | | |
| Q09 | Khusus keluar dari layar penuh: cukup dicatat, diberi peringatan, atau ujiannya dihentikan? | | |
| Q10 | Timer mulai kapan? Kalau waktu habis, apa yang terjadi? Apakah jadwal ujian (misalnya mulai jam 09.00) terpisah dari durasi pengerjaan (misalnya 60 menit)? | | |
| Q11 | Pengacakan: hanya urutan soal, atau pilihan jawaban juga? Kalau peserta menutup lalu melanjutkan ujian, apakah urutan yang sama muncul lagi? | | |

**Ruang jawaban Q01–Q11** (isi sesuai ID; kosong berarti belum dijawab; dua kolom terakhir pada tabel di atas juga dipakai untuk catatan dan tanggal):

Q01: __________________  Q02: __________________  Q03: __________________  Q04: __________________
Q05: __________________  Q06: __________________  Q07: __________________  Q08: __________________
Q09: __________________  Q10: __________________  Q11: __________________

**Pertanyaan migrasi** (dibahas saat migrasi ke LMS, bukan penghalang fase pengujian):

Q12: Saat CBT dipindahkan ke LMS: kursus dihubungkan ke `id_mk` atau `id_jadwal`? Tugas LMS dihubungkan ke ujian CBT dengan cara apa? Identitas pengguna dicocokkan bagaimana? Token dari LMS divalidasi oleh `cbt-api` langsung atau lewat gateway?

**Keputusan utama hasil konsultasi:**

1. __________________________________________________________________________
2. __________________________________________________________________________
3. __________________________________________________________________________

**Hal yang perlu dikerjakan berikutnya:**

1. __________________________________________________________________________
2. __________________________________________________________________________

Tanda tangan dosen: ______________________________  Tanggal: ______________

---

Sumber butir: `CBT-API.md` Bab 17 dan `docs/cbt-requirements-matrix.md` bagian B dan C. Nomor Q mengikuti matriks kebutuhan; Q12 adalah pertanyaan migrasi.
