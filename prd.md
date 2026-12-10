# PRD — Content Planner

Sistem perencanaan konten untuk divisi digital marketing. Pengguna saat ini satu orang. Gaya kerja ala database Notion: satu sumber data, tiga tampilan (Tabel, Papan, Kalender).

| | |
|---|---|
| Status | Implementasi Fase 1–6 Selesai |
| Stack | Laravel + Inertia + React (TypeScript), MySQL (XAMPP), Tailwind CSS |
| Tema | Dark theme saja, tanpa light mode dan tanpa tombol ganti tema |
| Pengguna | 1 orang (tanpa peran, tanpa registrasi publik) |

---

## 1. Tujuan

1. Semua rencana konten dari banyak akun media sosial ada di satu tempat.
2. Setiap konten terlihat tahapnya (Ide sampai Terbit) dan siap atau belum untuk tayang.
3. Pengguna tahu apakah target posting mingguan tiap akun sudah tercapai.
4. Data aman: bisa diekspor, diimpor kembali, dan dicadangkan otomatis.

**Ukuran berhasil**
- Menambah satu konten lengkap (judul, akun, format, tanggal) selesai dalam kurang dari 20 detik.
- Mengganti status konten cukup dengan satu geseran di Papan.
- Data bisa dipulihkan utuh dari file ekspor JSON.

## 2. Di luar lingkup (sekarang)

- Banyak pengguna, peran, komentar, riwayat perubahan.
- Posting otomatis ke platform sosial media atau integrasi API platform.
- Analitik performa (likes, reach, dan sejenisnya).
- Upload file aset. Aset hanya berupa link (Drive, Canva).
- Light mode.
- Aplikasi mobile native. Tampilan harus tetap bisa dipakai di layar kecil, tapi desktop adalah prioritas.

## 3. Istilah

| Istilah | Arti |
|---|---|
| Akun | Satu akun media sosial yang dikelola, misalnya "Kopi Senja" di Instagram |
| Konten | Satu rencana postingan |
| Pilar | Kategori isi konten, misalnya Promosi, Edukasi, Portofolio |
| Format | Bentuk konten: Reels, Carousel, Feed, Story, Video, Thread |
| Status | Tahap konten: Ide, Produksi, Review, Terjadwal, Terbit |
| Target mingguan | Jumlah posting yang diinginkan per akun per minggu |

## 4. Fitur

### 4.1 Akun
- **A1** Tambah akun lewat tombol `+` di sidebar: nama, platform, warna.
- **A2** Ubah dan arsipkan akun lewat menu `...` di baris akun. Akun yang punya konten tidak dihapus permanen, hanya diarsipkan.
- **A3** Klik satu akun untuk memfilter semua tampilan. "Semua akun" menghapus filter.
- **A4** Setiap akun punya target posting per minggu (angka, boleh 0 = tanpa target).
- **A5** Sidebar menampilkan jumlah konten per akun.

### 4.2 Konten dan properti
- **C1** Properti: judul, akun, format, status, tanggal tayang, pilar, caption, catatan produksi, link aset.
- **C2** Hanya judul dan akun yang wajib. Konten tanpa tanggal tayang diizinkan (contoh: ide mentah).
- **C3** Konten dibuat dan diedit lewat panel samping (slide-over), bukan pindah halaman, supaya konteks tabel atau papan tidak hilang.
- **C4** Hapus konten dengan konfirmasi.
- **C5** Duplikat konten (berguna untuk konten yang sama di platform berbeda).

### 4.3 Tiga tampilan
Tampilan dipilih lewat tab di atas daftar. Pilihan tampilan, akun aktif, dan kata pencarian disimpan di query string URL.

**Tabel**
- **T1** Daftar semua konten, urut tanggal tayang menaik. Konten tanpa tanggal di paling bawah.
- **T2** Kolom: Judul, Akun (chip berwarna dengan nama platform), Format, Status (chip berwarna), Tanggal tayang, Pilar, Checklist (misal `3/5`), Aset (ikon link bila ada).
- **T3** Klik baris membuka panel samping.
- **T4** Klik header kolom mengubah urutan.

**Papan**
- **B1** Lima kolom: Ide, Produksi, Review, Terjadwal, Terbit. Header kolom menampilkan jumlah kartu.
- **B2** Kartu menampilkan judul, chip akun, format, tanggal tayang, progres checklist.
- **B3** Geser kartu antar kolom untuk mengganti status, dan geser di dalam kolom untuk mengatur urutan. Perubahan tersimpan otomatis.
- **B4** Aturan perpindahan status (lihat bagian 6) berlaku. Bila ditolak, kartu kembali ke posisi semula dan muncul pesan yang menyebut apa yang kurang.
- **B5** Mendukung penggeseran lewat keyboard (aksesibilitas).

**Kalender**
- **K1** Tampilan bulanan, navigasi bulan sebelumnya, berikutnya, dan "Hari ini". Minggu dimulai Senin.
- **K2** Setiap sel tanggal menampilkan chip konten pada hari itu (warna mengikuti akun). Bila terlalu banyak, tampilkan "+N lagi".
- **K3** Klik tanggal kosong membuka panel konten baru dengan tanggal tayang sudah terisi.
- **K4** Klik chip membuka panel samping konten tersebut.
- **K5** Geser chip ke tanggal lain untuk mengubah tanggal tayang.
- **K6** Panel "Belum dijadwalkan" menampilkan konten tanpa tanggal. Konten dari panel ini bisa digeser ke tanggal di kalender.

### 4.4 Pencarian dan ringkasan
- **S1** Kotak cari di kanan atas mencari pada judul, caption, dan catatan produksi. Hasil memperbarui tampilan aktif secara langsung (tunda input sekitar 250 ms).
- **S2** Sidebar menampilkan jumlah konten per status (Ide, Produksi, Review, Terjadwal, Terbit). Jumlah mengikuti filter akun aktif.
- **S3** Klik baris status di sidebar memfilter tampilan ke status itu (klik lagi untuk melepas).

### 4.5 Checklist produksi
- **L1** Setiap konten punya daftar checklist. Item bisa ditambah, diubah, dihapus, diurutkan, dan dicentang langsung di panel samping.
- **L2** Saat konten dibuat, checklist terisi otomatis dari template sesuai format (template bisa diubah di pengaturan).
- **L3** Progres tampil sebagai `selesai/total` di Tabel dan sebagai bar tipis di kartu Papan.

### 4.6 Link aset
- **AS1** Satu kolom URL per konten (Drive, Canva, dan lain-lain). Divalidasi sebagai URL.
- **AS2** Di Tabel tampil sebagai ikon yang membuka link di tab baru. Domain disingkat (misal "Drive", "Canva") bila dikenali.

### 4.7 Target posting mingguan
- **W1** Bagian "Target minggu ini" di sidebar menampilkan satu baris per akun: nama, platform, `terhitung/target`, dan bar progres berwarna akun.
- **W2** Konten yang terhitung: berstatus **Terjadwal** atau **Terbit** dengan tanggal tayang di minggu berjalan (Senin sampai Minggu).
- **W3** Akun tanpa target tidak ditampilkan di bagian ini.
- **W4** Bar penuh (target tercapai) diberi penanda visual yang jelas.

### 4.8 Ringkasan bulanan per pilar
- **P1** Halaman "Pilar" menampilkan, untuk satu bulan (bisa diganti), jumlah konten per pilar, total, dan persentase.
- **P2** Bisa difilter per akun. Terdapat rincian per status di tiap pilar.
- **P3** Klik pilar membuka Tabel yang sudah difilter ke pilar dan bulan itu.
- **P4** Kelola pilar (tambah, ubah nama dan warna, arsipkan) lewat pengaturan.

### 4.9 Data: ekspor, impor, cadangan
- **D1** Ekspor JSON lengkap: akun, pilar, konten, checklist, template checklist. File bernama `content-planner-YYYY-MM-DD.json` dan memuat nomor versi skema.
- **D2** Ekspor CSV untuk konten (mengikuti filter akun aktif bila ada), dengan header kolom berbahasa Indonesia dan format tanggal yang terbaca spreadsheet. File CSV harus terbuka benar di Excel (UTF-8 dengan BOM).
- **D3** Impor JSON: pilih file, tampilkan pratinjau jumlah data yang akan masuk, pilih mode "Gabung" atau "Ganti semua" (yang kedua butuh konfirmasi tegas), lalu jalankan dalam satu transaksi database. Bila gagal, tidak ada data yang berubah.
- **D4** Cadangan otomatis: perintah artisan `planner:backup` menyimpan snapshot JSON ke `storage/app/backups` dan menyimpan 14 file terakhir. Dijalankan harian lewat scheduler.
- **D5** Sidebar bagian "Data" menampilkan tanggal cadangan terakhir dan tombol ekspor. Bila belum ada ekspor atau cadangan lebih dari 7 hari, tampilkan pengingat halus.

## 5. Model data

Bahasa kode dan database: Inggris. Teks antarmuka: Indonesia.

### accounts
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| name | string(80) | |
| platform | string | enum `Platform`: instagram, tiktok, linkedin, facebook, youtube, x, threads |
| color | string(7) | hex, dari palet preset |
| weekly_target | unsigned tinyint | default 0 |
| sort_order | unsigned int | |
| archived_at | timestamp null | |
| timestamps | | |

### pillars
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| name | string(60) unique | |
| color | string(7) | |
| archived_at | timestamp null | |
| timestamps | | |

### contents
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| account_id | FK accounts | restrict on delete |
| pillar_id | FK pillars null | null on delete |
| title | string(160) | |
| format | string | enum `ContentFormat`: reels, carousel, feed, story, video, thread |
| status | string | enum `ContentStatus`: idea, production, review, scheduled, published |
| publish_at | datetime null | zona waktu aplikasi |
| caption | text null | |
| production_notes | text null | |
| asset_url | string(500) null | |
| board_position | unsigned int | urutan dalam kolom status |
| timestamps | | |

Indeks: `(status, board_position)`, `(account_id, publish_at)`, `publish_at`.

### checklist_items
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| content_id | FK contents | cascade on delete |
| label | string(160) | |
| is_done | boolean | default false |
| sort_order | unsigned int | |

### checklist_templates
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| format | string | enum `ContentFormat` |
| label | string(160) | |
| sort_order | unsigned int | |

### Catatan teknis
- Engine InnoDB, charset `utf8mb4`, collation `utf8mb4_unicode_ci`.
- `publish_at` disimpan sebagai `datetime`. Bila jam tayang tidak dipakai, jam diabaikan di UI dan disimpan sebagai 00:00 (keputusan terbuka, lihat bagian 11).
- Zona waktu aplikasi diatur di `config/app.php` dan di `.env` sejak awal.

## 6. Aturan bisnis

Aturan perpindahan status. Ini **usulan default** dan belum dikonfirmasi, jadi dibuat mudah diubah di satu tempat (class `MoveContentToStatus`).

| Ke status | Syarat |
|---|---|
| Ide | Tidak ada |
| Produksi | Tidak ada |
| Review | Semua item checklist selesai (bila konten punya item) |
| Terjadwal | Tanggal tayang dan caption terisi |
| Terbit | Tanggal tayang terisi (boleh tanggal lampau) |

Perpindahan mundur (misal Review ke Produksi) selalu diizinkan. Pesan penolakan harus spesifik, contoh: "Belum bisa masuk Review: 2 item checklist belum selesai."

Aturan lain:
- Mengubah akun, format, atau status lewat form memakai validasi yang sama dengan geseran Papan.
- Mengganti format pada konten yang sudah punya checklist tidak mengubah checklist yang ada.
- Menghapus pilar yang masih dipakai hanya mengarsipkan, konten lama tetap menunjukkan nama pilarnya.

## 7. Desain (dark theme saja)

Arah visual mengikuti prototipe: gelap netral hangat, padat informasi, tenang, dengan satu aksen biru. Tampilan harus terasa seperti alat kerja, bukan situs promosi.

### Token warna
```
--bg            #1f1f1e   latar utama
--sidebar       #191918   latar sidebar
--surface       #262625   kartu, panel, input
--surface-hover #2d2d2c
--border        #323231
--text          #ececea
--text-muted    #8f8f8c
--accent        #6f9bff   tombol utama, fokus, tab aktif
--accent-text   #0f1a33   teks di atas aksen
--danger        #e5605a
```
Warna status (dipakai di chip, kolom Papan, ringkasan sidebar):

| Status | Warna |
|---|---|
| Ide | `#8c8c88` abu |
| Produksi | `#e8883a` oranye |
| Review | `#9b6ee8` ungu |
| Terjadwal | `#4a86f0` biru |
| Terbit | `#3fa56a` hijau |

Palet warna akun (preset yang bisa dipilih): oranye, ungu, biru, hijau, merah muda, teal, kuning, merah. Chip menggunakan latar transparan 12 sampai 16 persen dari warna dan teks warna penuh, seperti di prototipe.

### Tipografi
- Satu keluarga huruf geometris grotesk (Space Grotesk, atau yang paling mendekati prototipe), bobot 400, 500, 600.
- Skala: 12 (label kecil dan chip), 13 (tabel), 14 (isi), 16 (sub-judul), 28 (judul halaman).
- Teks memakai sentence case. Hindari huruf kapital semua dan label kecil di atas judul yang tidak punya fungsi.
- Angka pada tabel dan hitungan memakai `font-variant-numeric: tabular-nums`.

### Prinsip
1. Struktur visual membawa informasi: garis, chip, dan warna hanya dipakai bila menandai sesuatu (akun, status, progres), bukan hiasan.
2. Satu elemen yang diberi penekanan di tiap layar (tombol "Konten baru"). Sisanya tenang.
3. Radius sudut dibedakan menurut hierarki: chip kecil, input dan kartu sedang, panel dan modal lebih besar. Jangan satu radius untuk semua.
4. Gerak hanya sebagai jawaban atas aksi: panel samping masuk, kartu terangkat saat digeser, toast konfirmasi. Tidak ada animasi masuk dekoratif. Hormati `prefers-reduced-motion`.
5. Kontras teks minimal WCAG AA terhadap latar. Fokus keyboard selalu terlihat (cincin aksen).
6. `color-scheme: dark` pada root, supaya scrollbar, input, dan kontrol bawaan browser ikut gelap.

### Tata letak
```
+----------------+--------------------------------------------------+
| Content Planner|  Semua konten                  [Cari konten] [Konten baru]
|                |  Tabel | Papan | Kalender                        |
| Semua akun   7 |  ---------------------------------------------   |
|                |                                                  |
| Akun         + |        area tampilan aktif                       |
|  Kopi Senja ...|        (Tabel / Papan / Kalender)                |
|  ...           |                                                  |
| Target minggu  |                                                  |
| Ringkasan      |                                                  |
| Data           |                                                  |
+----------------+--------------------------------------------------+
```
- Sidebar lebar tetap (sekitar 236 px), bisa discroll sendiri. Di layar sempit menjadi drawer.
- Panel samping konten muncul dari kanan (lebar sekitar 480 px), dengan latar tampilan di belakangnya tetap terlihat.

### Teks antarmuka
- Tombol menyebut aksinya: "Simpan konten", "Hapus konten", "Tambah akun". Toast memakai kata yang sama: "Konten disimpan".
- Keadaan kosong memberi arah, contoh: "Belum ada konten di akun ini. Klik 'Konten baru' atau klik tanggal di kalender."
- Pesan galat menyebut apa yang salah dan cara memperbaikinya, tanpa permintaan maaf.

## 8. Halaman dan rute

| Rute | Fungsi |
|---|---|
| `/` | Redirect ke `/konten` |
| `/login` | Masuk (tanpa registrasi) |
| `/konten` | Tabel, Papan, Kalender. Query: `akun`, `tampilan`, `q`, `status`, `bulan` |
| `/pilar` | Ringkasan bulanan per pilar. Query: `bulan`, `akun` |
| `/pengaturan` | Kelola pilar, template checklist, data (ekspor, impor, cadangan) |

Aksi (JSON/Inertia, semua di balik autentikasi): buat, ubah, hapus, duplikat konten; pindah status dan posisi; pindah tanggal; CRUD checklist; CRUD akun dan pilar; ekspor dan impor.

## 9. Kebutuhan non-fungsional

- **Kode bersih:** TypeScript strict di frontend. Di backend: enum, Form Request, Action class untuk logika berisi aturan, API Resource untuk data keluar. Tidak ada logika bisnis di controller maupun di komponen React.
- **Struktur:** Tiga tampilan berbagi satu sumber data dan satu set komponen dasar (chip akun, chip status, kartu konten).
- **Performa:** Daftar sampai 2.000 konten tetap terasa lancar. Gunakan eager loading untuk mencegah N+1 dan hitung ringkasan di database.
- **Keamanan:** Autentikasi session, proteksi CSRF bawaan Laravel, registrasi dimatikan, batasi percobaan login, validasi semua input termasuk file impor.
- **Ketahanan data:** Impor dalam transaksi. Cadangan terjadwal. Foreign key aktif.
- **Aksesibilitas:** Semua aksi bisa dijangkau keyboard, termasuk menggeser kartu. Label ARIA pada elemen interaktif.
- **Pengujian:** Feature test untuk aturan status, penghitungan target mingguan, ekspor dan impor, dan filter. Test komponen untuk logika frontend yang rumit bila perlu.
- **Lokalisasi:** Antarmuka berbahasa Indonesia, format tanggal "08 Des 2026".

## 10. Rencana fase

| Fase | Isi | Status | Selesai bila |
|---|---|---|---|
| 1. Fondasi | Setup, auth, migrasi, enum, seeder, desain sistem, kerangka layout | Selesai | Login bisa, sidebar dan header tampil dengan data seeder |
| 2. Inti | Akun, konten, Tabel, panel samping, pencarian, filter | Selesai | Bisa mengelola akun dan konten dari Tabel |
| 3. Papan dan Kalender | Papan dengan drag and drop dan aturan status, Kalender dengan klik dan geser tanggal | Selesai | Status dan tanggal bisa diubah lewat geseran |
| 4. Operasional | Checklist dan template, link aset, target mingguan, ringkasan sidebar | Selesai | Semua kolom tabel terisi bermakna |
| 5. Data | Ekspor, impor, perintah cadangan, pengingat | Selesai | Pulihkan data dari file ekspor berhasil |
| 6. Wawasan dan poles | Ringkasan per pilar, pengujian, aksesibilitas, README | Selesai | Seluruh kriteria penerimaan terpenuhi |

### Catatan implementasi terhadap rencana awal
- Pembuatan pilar baru ditambahkan langsung secara *inline* di dalam panel samping konten agar pengguna tidak perlu berpindah halaman saat membuat konten baru.
- `MoveContentToStatus` digunakan bersama oleh geseran Papan dan form edit konten untuk memastikan konsistensi aturan status.

## 11. Pertanyaan terbuka

1. **Lokasi menjalankan aplikasi.** XAMPP di satu komputer (akses hanya dari komputer itu atau jaringan lokal) atau hosting nanti? Memengaruhi pengaturan produksi dan lokasi cadangan.
2. **Pilar global atau per akun?** Saat ini global. Per akun lebih fleksibel tapi ringkasan lintas akun jadi lebih rumit.
3. **Konten yang sama di beberapa platform.** Saat ini satu konten = satu akun, dan fitur Duplikat membantu. Alternatifnya satu konten dengan beberapa akun tujuan.
4. **Jam tayang.** Perlu disimpan, atau cukup tanggal?
5. **Aturan perpindahan status** di bagian 6: apakah sesuai dengan cara kerja nyata, atau terlalu ketat?
6. **Satu link aset atau beberapa?** Saat ini satu.

## 12. Kriteria penerimaan (ringkas)

- Data contoh dari prototipe (7 konten, 3 akun) bisa dimuat lewat seeder dan hasilnya sama: sidebar menampilkan 2 Ide, 2 Produksi, 1 Review, 1 Terjadwal, 1 Terbit, dan target mingguan Kopi Senja Instagram `2/3`.
- Filter akun mengubah Tabel, Papan, Kalender, ringkasan status, dan hitungan sidebar secara konsisten.
- Menggeser kartu ke Review saat checklist belum lengkap ditolak dengan pesan yang jelas dan kartu kembali.
- Klik tanggal kosong di Kalender membuka form dengan tanggal terisi, dan konten yang disimpan langsung muncul di tanggal itu.
- Ekspor JSON lalu impor mode "Ganti semua" menghasilkan data yang identik.
- Seluruh layar hanya tampil dalam tema gelap, termasuk kontrol bawaan browser.
