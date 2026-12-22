# Lembar Konsultasi CBT U-Cademy — 1 Halaman

**Nama:** __________________________  **Tanggal:** ______________  **Dosen pembimbing:** Pak Fitrah

> **Catatan:** Pertanyaan di bawah memakai bahasa sehari-hari dan contoh konkret. Jawaban dosen ditulis di kolom *Jawaban / catatan* beserta tanggalnya. Usulan penulis tidak ditampilkan agar tidak tercampur dengan jawaban.

**Perubahan arah — 4 Desember 2026:** proyek ini sekarang membangun **CBT internal pengganti layanan/API CBT eksternal** yang diuji terpisah di `cbt-api` + `cbt-frontend`, tanpa mengubah `lms-backend`/`lms-frontend`/`lms-mobile`. Butir 12 lama (login/enrollment LMS masuk lingkup proyek) **tidak lagi diajukan** dan diubah menjadi pertanyaan migrasi, bukan penghalang fase pengujian. Q01–Q11 tetap terbuka. Sumber perubahan arah: Irgi Febryansyah (pengembang); Pak Fitrah tetap dosen pembimbing.

**Sudah diarahkan sebelumnya** (tidak perlu diputus ulang): empat tipe soal (pilihan tunggal, pilihan ganda, esai, unggah dokumen); bobot ditentukan pengajar dengan total maksimal 100; ujian memiliki pengaturan waktu; urutan soal diacak; jawaban disimpan otomatis tiap diisi dan pengerjaan dapat dilanjutkan; pemantauan dasar saat ujian; soal yang sudah dipublikasikan tidak diubah.

| Q | Pertanyaan | Jawaban / catatan dosen | Tgl |
|---|---|---|---|
| Q01 | Kalau satu soal punya beberapa jawaban benar dan peserta memilih sebagian benar + satu pilihan salah, soalnya dianggap salah total (nilai 0) atau dapat nilai sebagian? | | |
| Q02 | Misalnya total bobot soal hanya 80 dan peserta mendapat 60 poin. Nilai akhirnya ditulis 60, atau dikonversi ke skala 100 menjadi 75? | | |
| Q03 | Peserta boleh mengerjakan ujian yang sama berapa kali? | | |
| Q04 | Setelah peserta selesai, kapan hasilnya boleh dilihat? Langsung, setelah dosen menilai, atau setelah dosen mempublikasikan? Apakah peserta boleh melihat nilai tiap soal, komentar, atau kunci jawaban? | | |
| Q05 | Ujian dikerjakan lewat web di laptop/PC, lewat aplikasi HP, atau dua-duanya? | | |
| Q06 | Untuk jawaban yang diunggah: boleh format apa (PDF, foto, Word)? Maksimal berapa MB? Satu soal boleh lebih dari satu berkas? | | |
| Q07 | Kalau ujian sudah terbit tapi ada soal yang salah, apa yang sebaiknya dilakukan pengajar? Tarik ujiannya, batalkan soal itu saja, atau terbitkan ujian versi baru yang sudah diperbaiki? | | |
| Q08 | Selama ujian, aktivitas apa yang ingin dicatat? Misalnya pindah tab, keluar layar penuh, atau jendela ujian tidak aktif. Catatan itu hanya untuk laporan dosen, atau bisa memengaruhi status ujian peserta? | | |
| Q09 | Kalau peserta keluar dari layar penuh, sistem cukup mencatat, memberi peringatan, atau langsung menghentikan ujian? | | |
| Q10 | Timer mulai kapan: saat jadwal ujian dimulai atau saat peserta membuka soal pertama? Kalau waktu habis, jawaban otomatis dikumpulkan? Apakah jadwal (misalnya 09.00–10.00) berbeda dari durasi pengerjaan (misalnya 60 menit)? | | |
| Q11 | Soal diacak. Apakah pilihan jawaban A–D juga ikut diacak? Kalau peserta keluar lalu masuk lagi, urutan soal dan pilihan harus tetap sama atau boleh berbeda? | | |

**Ruang jawaban Q01–Q11** (isi sesuai ID; kosong berarti belum dijawab; dua kolom terakhir pada tabel di atas juga dipakai untuk catatan dan tanggal):

Q01: __________________  Q02: __________________  Q03: __________________  Q04: __________________
Q05: __________________  Q06: __________________  Q07: __________________  Q08: __________________
Q09: __________________  Q10: __________________  Q11: __________________

**Pertanyaan migrasi** (dibahas saat migrasi ke LMS, bukan penghalang fase pengujian):

Q12: Saat nanti dihubungkan ke LMS: kelas diambil dari data mata kuliah (`id_mk`) atau jadwal (`id_jadwal`)? Tugas LMS dipasangkan ke ujian CBT lewat apa? Peserta dikenali dari akun LMS-nya bagaimana? Token dari LMS dicek langsung oleh `cbt-api` atau lewat gateway?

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
