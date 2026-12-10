# PRD — Content Planner (Produk Langganan)

Aplikasi perencanaan konten media sosial yang dijual ke publik dengan langganan bulanan dan tahunan. Semua pengelolaan pelanggan dan pembayaran dilakukan manual oleh admin.

| | |
|---|---|
| Status | Draf 2 (menggantikan draf 1 yang untuk satu pengguna) |
| Stack | Laravel + Inertia + React (TypeScript), MySQL/MariaDB (XAMPP), Tailwind CSS |
| Tema | Gelap, terang, dan ikuti sistem |
| Model bisnis | Langganan prabayar, paket Starter dan Pro, siklus bulanan dan tahunan |
| Pembayaran | Manual. Tanpa payment gateway. Admin mencatat pembayaran dan memperpanjang |
| Pendaftaran | Tidak ada daftar mandiri. Akun pelanggan hanya dibuat admin |

Dokumen terkait: `database.md` (skema MySQL), `design.md` (desain antarmuka), `prompts.md` (urutan prompt pengerjaan).

---

## 0. Kondisi proyek saat ini

Sudah ada dan **tidak dibuat ulang**: login dan panel admin "Kelola pengguna" (cari, tambah pengguna, ringkasan Total/Aktif/Kedaluwarsa, kolom paket, masa aktif, jumlah akun dan konten, tombol +1 Bulan, +1 Tahun, Ubah, Nonaktifkan, Hapus).

Yang perlu **diselaraskan** dengan dokumen ini ada di bagian 11.

## 1. Tujuan dan prinsip

**Tujuan**
1. Pelanggan merencanakan, menjadwalkan, dan mengevaluasi konten semua akun media sosialnya di satu tempat.
2. Pelanggan melihat kemajuan (status konten), target, dan performa (report) dalam satu dashboard.
3. Admin menjual, memperpanjang, dan memantau langganan tanpa sistem pembayaran otomatis.

**Prinsip**
1. **Mudah dipahami orang awam.** Bahasa sehari-hari, menu sedikit, satu tujuan per halaman, keadaan kosong yang memberi arah.
2. **Mudah dirawat.** Kode disusun per fitur. Satu fitur satu folder. Ada peta proyek berbahasa awam (`docs/PETA-PROYEK.md`).
3. **Data pelanggan terpisah total.** Satu pelanggan tidak boleh bisa melihat data pelanggan lain.
4. **Tidak ada kejutan penagihan.** Pelanggan selalu tahu kapan paketnya habis dan apa yang terjadi sesudahnya.

## 2. Peran

| Peran | Siapa | Bisa |
|---|---|---|
| **Admin** | Pemilik produk | Semua di panel admin (pelanggan, paket, harga, pembayaran, kupon, pengumuman, log, ringkasan bisnis), masuk sebagai pengguna untuk dukungan |
| **Owner** | Pelanggan (pemegang paket) | Semua fitur pelanggan, mengelola tim (Pro), melihat info paket |
| **Member** | Anggota tim milik Owner (hanya paket Pro) | Fitur pelanggan (Dashboard, Content Planner, Calendar, To Do, Report). Tidak bisa mengelola tim dan tidak melihat info paket |

Satu pelanggan memiliki satu **workspace**. Semua data milik workspace, bukan milik pengguna perorangan.

## 3. Paket dan langganan

### 3.1 Paket
Nilai di bawah adalah **contoh awal**. Semuanya disimpan di database dan diubah dari admin, tidak ditulis di kode.

| | Starter | Pro |
|---|---|---|
| Pengguna | 1 (pemilik saja) | Pemilik + 5 anggota bawaan |
| Akun media sosial | 3 | 15 |
| Konten | 150 aktif | Tak terbatas |
| Anggota tambahan | Tidak bisa | Berbayar, kelipatan 5 |
| Semua fitur lain | Sama | Sama |

Bulanan dan tahunan berisi fitur yang sama. Hanya harga berbeda. Harga dan batas diatur dari admin.

### 3.2 Anggota tambahan (Pro)
- Bawaan Pro: 5 anggota. Menambah anggota dalam kelipatan 5, dengan biaya (harga per paket anggota diatur admin per siklus).
- Penambahan paket anggota dilakukan admin saat mencatat pembayaran. Pelanggan tidak membeli sendiri.
- Kuota anggota = bawaan + (jumlah paket tambahan × 5).

### 3.3 Daur hidup langganan
| Tahap | Perilaku |
|---|---|
| Aktif | Semua fitur sesuai batas paket |
| Akan habis | Banner dan pemberitahuan pada hari-hari yang diatur (default H-7, H-3, H-1, hari H) |
| Masa tenggang | Setelah habis, tetap bisa dipakai penuh selama beberapa hari (default 3, diatur admin) |
| Habis | Mode **baca saja**. Data tetap utuh, tidak bisa menambah atau mengubah, ekspor data tetap bisa |
| Nonaktif | Diatur admin. Tidak bisa masuk dan melihat pesan "Hubungi admin" |
| Dihapus | Admin menghapus pelanggan: data disembunyikan 30 hari lalu dihapus permanen oleh perintah terjadwal |

### 3.4 Batas paket
Saat batas tercapai (akun, konten, anggota), tombol tambah menampilkan pesan yang jelas, contoh: "Paket Starter sampai 3 akun. Hubungi admin untuk upgrade ke Pro." disertai tombol kontak (nomor atau email admin diatur di Pengaturan sistem). Data yang sudah ada tidak pernah dihapus saat paket turun, hanya tidak bisa menambah.

### 3.5 Pembayaran manual
Alur: pelanggan membayar ke admin (transfer, QRIS pribadi, tunai, lainnya) → admin membuka dialog **Catat pembayaran dan perpanjang** → masa aktif bertambah, pembayaran tercatat. Tidak ada checkout online.

## 4. Fitur pelanggan

### 4.1 Dashboard
Filter **dropdown akun** di kanan atas ("Semua akun" atau satu akun). Semua blok mengikuti pilihan ini.

- **D1 Status konten.** Kartu per status (Ide, Produksi, Review, Terjadwal, Terbit): jumlah konten dan persentase dari total, ditambah bar bertumpuk yang menunjukkan sebaran. Klik satu status membuka Content Planner terfilter ke status itu.
- **D2 Target.** Untuk akun terpilih: progres target **mingguan** dan **bulanan** (`terhitung/target` dengan bar). Untuk "Semua akun": satu baris per akun yang punya target. Konten yang terhitung: berstatus Terjadwal atau Terbit dengan tanggal tayang di periode itu.
- **D3 Grafik performa.** Garis tren dari data Report: pilih metrik (jangkauan, tayangan, interaksi, engagement rate) dan periode (7, 30, 90 hari). Ada ringkasan angka total periode dan perbandingan dengan periode sebelumnya.
- **D4 Konten terbaik dan terburuk.** Dua daftar, masing-masing 5 konten, berdasarkan engagement rate (metrik bisa diganti: jangkauan atau tayangan) pada periode yang sama dengan D3. Hanya konten yang punya data Report.
- **D5** Bila belum ada data Report, D3 dan D4 menampilkan keadaan kosong dengan tombol "Isi report pertama".
- **D6** Dashboard pelanggan baru yang masih kosong menampilkan kartu "Mulai di sini" berisi tiga langkah: tambah akun, tambah konten, isi report.

### 4.2 Checklist To Do
Daftar pekerjaan project.
- **T1** Properti: judul, deskripsi, **tanggal mulai**, **tanggal selesai**, **status**, akun (opsional), konten terkait (opsional), penanggung jawab (anggota tim, hanya Pro).
- **T2** Status: **Belum mulai**, **Berjalan**, **Tertunda**, **Selesai**. Tanda **Terlambat** muncul otomatis bila tanggal selesai sudah lewat dan status belum Selesai (bukan status tersendiri).
- **T3** Tampilan daftar dikelompokkan per status, dengan kotak centang cepat untuk menandai Selesai. Urut tanggal selesai terdekat.
- **T4** Filter: akun, status, penanggung jawab. Pencarian judul.
- **T5** Tanggal selesai tidak boleh sebelum tanggal mulai.
- **T6** Saat tugas ditandai Selesai, waktu selesai dicatat.

### 4.3 Calendar
- **K1** Kalender bulanan, minggu mulai Senin. Default menampilkan **semua akun**.
- **K2** Filter **akun** dan filter **status** (boleh pilih beberapa status).
- **K3** Di atas kalender: **hitungan konten bulan ini yang sudah punya tanggal tayang**: total, dan rincian per status. Mengikuti filter yang aktif.
- **K4** Klik tanggal kosong menambah konten dengan tanggal terisi. Klik chip membuka konten. Seret chip ke tanggal lain mengubah tanggal tayang.
- **K5** Panel "Belum dijadwalkan" untuk konten tanpa tanggal, bisa diseret ke kalender.
- **K6** Chip diberi warna akun. Navigasi bulan sebelumnya, berikutnya, dan "Hari ini".

### 4.4 Content Planner
Halaman utama untuk mengisi dan mengelola konten. Dua tampilan: **Tabel** dan **Papan** (kolom Ide → Produksi → Review → Terjadwal → Terbit, kartu bisa digeser).

**Form konten** (panel samping), dibagi tiga bagian:
- **Informasi dasar:** Akun, Platform (terisi otomatis dari akun, hanya tampil), Tanggal tayang, Judul konten, Tipe konten (Reels, Carousel, Feed, Story, Video, Thread), Content pillar, Status.
- **Tautan:** Referensi (link), Link brief, Link design (Canva, Figma, atau Drive). Setiap tautan divalidasi sebagai URL dan ditampilkan dengan nama layanan bila dikenali.
- **Copywriting:** Hook / teks cover, Body copy, Caption. Setiap kolom punya penghitung karakter.

Aturan:
- **C1** Wajib: judul dan akun. Tanggal tayang boleh kosong.
- **C2** Perpindahan status: Terjadwal butuh tanggal tayang dan caption. Terbit butuh tanggal tayang. Mundur selalu boleh. Pesan penolakan menyebut apa yang kurang.
- **C3** Filter: akun, status, pilar, tipe konten. Pencarian di judul dan copywriting. Urut default: tanggal tayang menaik, tanpa tanggal di bawah.
- **C4** Duplikat dan hapus (dengan "Urungkan" beberapa detik).
- **C5** Konten berstatus Terbit menampilkan tombol **Isi report** yang membuka halaman Report dengan konten itu terpilih.
- **C6** Konten yang dibuat ditandai pembuatnya (berguna di tim).

### 4.5 Report
Halaman input data performa dan melihat grafiknya.
- **R1** Form: **tanggal upload**, **judul konten** (bisa memilih konten Terbit yang ada atau mengetik bebas), akun, **evaluasi deskriptif** (teks bebas: apa yang berhasil dan tidak), dan **data performa**: tayangan, jangkauan, views, suka, komentar, bagikan, simpan, klik tautan, tambahan pengikut. Semua angka opsional kecuali yang dipakai grafik.
- **R2** Engagement rate dihitung otomatis: (suka + komentar + bagikan + simpan) ÷ jangkauan × 100. Bila jangkauan kosong, pakai tayangan. Bila keduanya kosong, tidak dihitung.
- **R3** Satu konten boleh punya satu report. Memilih konten yang sudah punya report membuka report itu untuk diubah.
- **R4** Tabel report (urut tanggal upload terbaru) dengan filter akun dan periode.
- **R5** Grafik di halaman ini, dari data yang sama dengan Dashboard: tren jangkauan dan tayangan, interaksi per hari, performa per pilar, dan (bila Semua akun) perbandingan antar akun. Setiap grafik punya tabel angka alternatif.
- **R6** Data yang diinput di sini langsung memperbarui Dashboard.

### 4.6 Pemberitahuan
- **N1** Ikon lonceng di header dengan jumlah yang belum dibaca, dan halaman daftar pemberitahuan.
- **N2** Jenis: **paket akan habis** (pada hari yang diatur admin), **paket berakhir** (masa tenggang dan mode baca saja), dan **pengumuman dari admin**.
- **N3** Banner di atas aplikasi untuk paket yang akan habis, berisi sisa hari dan tombol hubungi admin. Bisa ditutup, muncul lagi keesokan harinya.
- **N4** Pemberitahuan paket hanya untuk Owner.
- **N5** Pengumuman penting tampil sebagai banner sampai dibaca.

### 4.7 Tim (hanya paket Pro, hanya Owner)
- **M1** Daftar anggota: nama, email, status, login terakhir. Penanda kuota "3 dari 5 terpakai".
- **M2** Tambah anggota: nama, email, **sandi dibuatkan Owner**. Anggota diminta mengganti sandi saat login pertama.
- **M3** Ubah nama, reset sandi, nonaktifkan, dan hapus anggota. Data yang dibuat anggota tetap milik workspace.
- **M4** Saat kuota penuh: pesan "Tambah paket anggota (kelipatan 5) lewat admin" dan tombol hubungi admin.
- **M5** Owner tidak bisa melihat sandi yang sudah dibuat, hanya menggantinya.
- **M6** Email harus unik di seluruh sistem.

### 4.8 Pengaturan
- **P1 Profil:** nama, ganti sandi.
- **P2 Tema:** Ikuti sistem (default), Terang, Gelap. Disimpan per pengguna.
- **P3 Akun media sosial:** tambah, ubah, arsipkan. Nama, platform, warna, target mingguan, target bulanan.
- **P4 Pilar konten:** tambah, ubah, arsipkan. Nama dan warna.
- **P5 Info paket** (Owner): paket, siklus, masa aktif, batas pemakaian ("2 dari 3 akun"), kontak admin.
- **P6 Ekspor data** (Owner): unduh semua data workspace sebagai JSON atau konten sebagai CSV. Tetap bisa dilakukan saat mode baca saja.

## 5. Fitur admin

Panel admin memakai tampilan yang sudah ada. Navigasi atas: Pengguna, Pembayaran, Paket dan harga, Kupon, Ringkasan, Pengumuman, Log aktivitas, Pengaturan.

### 5.1 Sudah ada (disesuaikan)
Daftar pengguna, cari, ringkasan jumlah, tombol aksi per pengguna. Penyesuaian di bagian 11.

### 5.2 Pelanggan
- **A1 Tambah pelanggan:** nama, email, sandi awal (dibuat admin), paket, siklus, tanggal mulai, masa aktif, paket anggota tambahan (Pro). Opsi "catat pembayaran awal" sekaligus.
- **A2 Ubah pelanggan:** nama, email, paket, catatan internal. Reset sandi.
- **A3 Nonaktifkan atau aktifkan** pelanggan. **Hapus** (penghapusan lunak 30 hari).
- **A4** Kolom Data menampilkan jumlah akun dan konten, ditambah jumlah anggota tim untuk Pro.

### 5.3 Pembayaran dan perpanjangan
- **A5 Catat pembayaran dan perpanjang** (dialog): paket, siklus, jumlah periode, paket anggota tambahan, kupon, metode, tanggal bayar, catatan, bukti bayar (gambar atau PDF, opsional). Nominal dihitung otomatis dari harga dikurangi diskon dan bisa dilihat sebelum disimpan. Masa aktif baru dimulai dari **tanggal akhir lama bila belum habis**, atau dari hari pencatatan bila sudah habis.
- **A6** Tombol **+1 Bulan** dan **+1 Tahun** tetap ada sebagai jalan pintas yang membuka dialog A5 dengan siklus terisi.
- **A7 Perpanjang gratis** (hadiah atau kompensasi): nominal 0 dengan alasan wajib.
- **A8 Daftar pembayaran:** filter bulan, pelanggan, metode. Pembayaran yang salah dibatalkan (void) dengan alasan, bukan dihapus. Masa aktif otomatis dihitung ulang.

### 5.4 Paket dan harga
- **A9** Ubah batas paket (akun, konten, anggota bawaan, ukuran paket anggota) dan harga per siklus, termasuk harga paket anggota tambahan.
- **A10** Perubahan harga tidak memengaruhi pembayaran lama (pembayaran menyimpan nilai saat dicatat).
- **A11** Paket bisa dinonaktifkan agar tidak bisa dipilih untuk pelanggan baru.

### 5.5 Kupon dan voucher
- **A12** Kode, nama, jenis (**persen**, **potongan nominal**, **gratis hari**), nilai, berlaku untuk paket dan siklus tertentu (atau semua), tanggal berlaku, batas total pemakaian, satu kali per pelanggan, aktif atau tidak.
- **A13** Kupon diterapkan admin di dialog A5 (pelanggan menyebutkan kode saat membayar). Riwayat pemakaian per kupon.

### 5.6 Masuk sebagai pengguna (impersonate)
- **A14** Tombol di baris pelanggan. Wajib mengisi **alasan**. Pilih mode **Hanya lihat** (default) atau **Bisa ubah**.
- **A15** Selama aktif, banner merah tetap di atas aplikasi dengan nama pengguna, alasan, dan tombol **Keluar dari mode ini**. Otomatis berakhir setelah 30 menit.
- **A16** Aksi sensitif diblokir saat impersonate: ganti email atau sandi, kelola tim, ekspor data.
- **A17** Semua aksi selama impersonate dicatat dengan identitas admin. Mulai dan akhir sesi tercatat di jejak audit.
- **A18** Admin tidak bisa masuk sebagai admin lain.

### 5.7 Ringkasan bisnis
Definisi angka ada di bagian 8.
- **A19** Kartu: pelanggan berbayar aktif, akan habis (30 hari, bisa diatur), sudah habis, pendapatan bulan ini, pendapatan bulan lalu, pendapatan bulanan setara (MRR), tingkat berhenti (churn) bulan lalu.
- **A20** Grafik pendapatan 12 bulan terakhir dan jumlah pelanggan aktif.
- **A21** Daftar "Akan habis" dengan sisa hari dan tombol perpanjang.
- **A22** Rincian pelanggan per paket dan siklus.

### 5.8 Log aktivitas
- **A23** Daftar kejadian dengan filter pelanggan, pengguna, jenis kejadian, dan tanggal.
- **A24** Yang dicatat: login dan login gagal, perubahan langganan dan pembayaran, aksi admin, impersonate, perubahan tim, ekspor data, penghapusan data. Perubahan konten harian tidak dicatat.

### 5.9 Pengumuman
- **A25** Judul, isi, tingkat (Info atau Penting), target (semua pelanggan, paket tertentu, atau pelanggan tertentu), tampil dari dan sampai tanggal, aktif atau tidak.
- **A26** Pelanggan menerimanya di Pemberitahuan (dan banner bila Penting). Admin melihat berapa pengguna yang sudah membaca.

### 5.10 Pengaturan sistem
- **A27** Hari pemberitahuan sebelum habis (default 7, 3, 1, 0), lama masa tenggang (default 3 hari), ambang "akan habis" di ringkasan (default 30 hari), kontak admin (WhatsApp dan email) untuk tombol "hubungi admin".

## 6. Tema dan struktur aplikasi

**Tema**
- Gelap, terang, atau ikuti sistem. Default ikuti sistem. Pilihan disimpan di profil pengguna dan diterapkan sebelum halaman tampil (tanpa kedipan).
- Semua warna lewat token, sehingga satu komponen bekerja di kedua tema. Rincian di `design.md`.

**Navigasi pelanggan** (urutan menu): Dashboard, Content Planner, Calendar, Checklist To Do, Report, Tim (hanya Pro dan Owner), Pengaturan. Lonceng pemberitahuan dan menu pengguna di header.

**Mudah dirawat**
- Backend dan frontend disusun **per fitur** (lihat bagian 10).
- Aturan bisnis hanya ada di Action class, tidak di controller dan tidak di komponen React.
- Satu set komponen antarmuka dipakai di semua halaman.
- Nama kode bahasa Inggris, teks antarmuka bahasa Indonesia.
- Dokumentasi: `README.md` (pasang dan jalankan), `docs/PETA-PROYEK.md` ("kalau mau ubah X, buka file Y"), `docs/PANDUAN-ADMIN.md` (langkah harian admin).

## 7. Aturan bisnis penting

1. **Isolasi data.** Semua tabel pelanggan punya `workspace_id`. Semua query dibatasi ke workspace pengguna lewat global scope, dan semua aksi dijaga policy. Ada pengujian khusus yang membuktikan pelanggan A tidak bisa membaca atau mengubah data pelanggan B lewat URL, id, maupun form.
2. **Mode baca saja** setelah masa tenggang: semua aksi tulis ditolak di server (bukan hanya disembunyikan di layar), kecuali ekspor data dan ganti tema.
3. **Batas paket** diperiksa di server pada setiap penambahan akun, konten, dan anggota.
4. **Anggota Pro:** kuota = anggota bawaan + paket tambahan × ukuran paket. Menurunkan paket tidak menghapus anggota, tetapi anggota baru tidak bisa ditambah.
5. **Masa aktif** selalu dihitung dari daftar periode langganan (bukan hanya mengubah tanggal), supaya pendapatan dan churn bisa dihitung.
6. **Pembayaran** tidak dihapus. Hanya bisa dibatalkan (void) dengan alasan, dan tercatat di log.
7. **Sandi anggota** dibuat Owner, disimpan ter-hash, dan wajib diganti saat login pertama.
8. **Impersonate** mengikuti aturan A14 sampai A18.
9. **Status konten:** aturan perpindahan di C2. Berada di satu Action (`MoveContentToStatus`) agar mudah diubah.

## 8. Definisi angka

| Angka | Rumus |
|---|---|
| Progres target mingguan | Jumlah konten berstatus Terjadwal atau Terbit dengan tanggal tayang pada minggu berjalan (Senin sampai Minggu), per akun |
| Progres target bulanan | Sama, untuk bulan kalender berjalan |
| Engagement rate | (suka + komentar + bagikan + simpan) ÷ jangkauan × 100. Bila jangkauan kosong, pakai tayangan |
| Konten terbaik atau terburuk | 5 report dengan engagement rate tertinggi atau terendah pada periode dan akun terpilih (yang punya nilai) |
| Pelanggan berbayar aktif | Workspace berstatus aktif yang punya periode langganan berjalan dengan pembayaran bernilai lebih dari 0 |
| Akan habis | Workspace aktif dengan masa aktif berakhir dalam N hari ke depan (default 30) |
| Pendapatan bulan | Jumlah total pembayaran berstatus paid dengan tanggal bayar di bulan itu |
| MRR | Untuk tiap periode berjalan: total pembayaran ÷ jumlah bulan periode. Dijumlahkan. Periode gratis bernilai 0 |
| Churn bulan M | Dari periode langganan yang **berakhir** di bulan M: persentase yang **tidak** disambung periode baru dalam masa tenggang setelah tanggal akhirnya |

## 9. Kebutuhan non-fungsional

- **Keamanan:** sandi ter-hash, batas percobaan login, sesi aman, CSRF, validasi semua input, URL tautan hanya http dan https, berkas bukti bayar divalidasi tipe dan ukuran, penyimpanan bukti tidak bisa diakses publik tanpa otorisasi.
- **Isolasi data:** lihat bagian 7. Pengujian isolasi wajib lulus sebelum rilis.
- **Performa:** daftar sampai 5.000 konten per workspace tetap lancar. Tidak ada N+1. Agregat dashboard dihitung di database.
- **Cadangan:** `mysqldump` terjadwal di server dengan rotasi, ditambah ekspor data per pelanggan.
- **Aksesibilitas:** kontras AA di kedua tema, semua aksi bisa lewat keyboard, grafik punya tabel alternatif.
- **Pengujian:** feature test untuk isolasi, batas paket, mode baca saja, aturan status, rumus angka (target, engagement, churn), impersonate, dan pembayaran.
- **Lokalisasi:** Bahasa Indonesia, tanggal "08 Des 2026", mata uang Rupiah tanpa desimal.

## 10. Struktur proyek (per fitur)

```
app/
  Enums/                    Status, tipe konten, platform, peran, paket
  Features/
    Dashboard/              Controller, Queries, Resources
    Contents/               Controller, Requests, Actions, Resources
    Calendar/
    Reports/
    Tasks/
    Accounts/               akun media sosial
    Pillars/
    Team/
    Notifications/
    Settings/
    Billing/                bagian pelanggan: info paket, batas
    Admin/
      Customers/ Payments/ Plans/ Coupons/ Impersonation/
      BusinessSummary/ ActivityLog/ Announcements/ SystemSettings/
  Models/
  Support/                  Tenant scope, PlanLimits, ActivityLogger
resources/js/
  features/<nama-fitur>/    pages, components, hooks, types
  components/ui/            komponen dasar (tombol, input, chip, modal, ...)
  components/domain/        chip akun, chip status, kartu konten, ...
  layouts/                  AppLayout (pelanggan), AdminLayout
  styles/tokens.css         token tema
docs/
  PETA-PROYEK.md  PANDUAN-ADMIN.md
```
Aturan: satu fitur satu folder. File dibuka berdasarkan nama fitur. Tidak ada folder "utils" yang menumpuk campur aduk.

## 11. Penyesuaian terhadap proyek yang sudah ada

| Yang ada | Penyesuaian |
|---|---|
| Satu tabel pengguna dengan kolom paket | Pisahkan: `users` (orang), `workspaces` (pelanggan), `subscription_periods` (riwayat masa aktif), `payments`. Pindahkan data lama ke struktur baru |
| Kolom "Paket" = Tahunan | Menjadi dua kolom: **Paket** (Starter atau Pro) dan **Siklus** (Bulanan atau Tahunan) |
| +1 Bulan, +1 Tahun mengubah tanggal | Membuka dialog catat pembayaran (A5) sehingga ada riwayat pembayaran |
| Hapus = hapus permanen | Penghapusan lunak 30 hari |
| Ringkasan Total, Aktif, Kedaluwarsa | Tambah akan habis, pendapatan, churn (bagian 5.7) |
| Tidak ada peran anggota | Tambah peran `member` dan penanda workspace |
| Tema hanya gelap | Dua tema dengan token (bagian 6) |

## 12. Rencana fase (Status Implementasi)

| Fase | Isi | Status |
|---|---|---|
| 1 | Audit proyek yang ada, skema tenant (workspace, peran, paket), pengujian isolasi, sistem tema dan kerangka layout | Selesai |
| 2 | Pengaturan (akun, pilar, profil, tema) dan Content Planner (tabel, form, papan) | Selesai |
| 3 | Calendar | Selesai |
| 4 | Report dan grafik | Selesai |
| 5 | Dashboard | Selesai |
| 6 | Checklist To Do | Selesai |
| 7 | Langganan sisi pelanggan: batas paket, mode baca saja, Tim (Pro), Pemberitahuan | Selesai |
| 8 | Admin lanjutan: paket dan harga, pembayaran dan perpanjangan, kupon, ringkasan bisnis, impersonate, log, pengumuman, pengaturan sistem | Selesai |
| 9 | Ekspor dan cadangan, audit keamanan, aksesibilitas, poles, dokumentasi | Selesai |

### Catatan Penyimpangan dari Rencana Awal
- **Migrasi skema konten & tugas:** kolom lama `checklist_items` dan `checklist_templates` tetap dipertahankan di database untuk kompatibilitas mundur, sementara alur produksi aktif menggunakan fitur **Checklist To Do** (`tasks`).
- **Impor JSON pelanggan:** sesuai asumsi bagian 13 butir 9, tab **Data** di Pengaturan pelanggan berfokus pada **Unduh JSON** dan **Unduh CSV** oleh Owner (impor massal ditunda).
- **Pembersihan pelanggan terhapus lunak (`workspaces:purge`):** bila workspace sudah memiliki arsip `payments` (relasi `RESTRICT`), seluruh data operasional & pengguna dihapus permanen sementara baris `workspaces` tetap dipertahankan dalam status terhapus lunak agar arsip pembayaran tetap utuh.

Alasan urutan: Dashboard bergantung pada Content Planner dan Report. Fitur langganan dibangun setelah fitur inti supaya batas paket bisa diuji dengan data nyata.

## 13. Asumsi dan pertanyaan terbuka

Hal berikut kuputuskan sendiri agar dokumen bisa berjalan. Mohon dikonfirmasi atau dikoreksi.

1. **"Target Project" di Dashboard** kuartikan sebagai target posting mingguan dan bulanan per akun. Bila maksudnya progres Checklist To Do, blok D2 perlu diganti.
2. **Anggota bawaan 5** kuhitung **di luar Owner** (total 6 pengguna). Bila 5 termasuk Owner, kuota menjadi 4 anggota.
3. **Peran Member** tidak berbeda satu sama lain dan bisa mengubah semua data kecuali tim dan paket. Belum ada peran khusus seperti peninjau.
4. **Platform melekat pada akun.** Satu akun = satu platform, dan platform di konten terisi otomatis. Bila satu merek perlu beberapa platform, buat satu akun per platform.
5. **Satu link** per jenis (referensi, brief, design). Belum mendukung banyak link.
6. **Checklist produksi per konten dari draf 1 dihapus** dan digantikan Checklist To Do (tugas bisa dikaitkan ke konten).
7. **Perilaku setelah habis:** masa tenggang 3 hari lalu baca saja. Bisa diatur admin.
8. **Batas Starter dan Pro** pada bagian 3.1 hanya contoh.
9. **Ekspor ada, impor data ditunda.** Pelanggan baru mengisi data dari awal.
10. **Kupon diterapkan admin**, bukan diisi pelanggan sendiri, karena tidak ada checkout.
11. **Data report diinput manual.** Tidak ada integrasi API platform.
12. **Log aktivitas** hanya kejadian penting (bagian 5.8).
13. **Pemberitahuan hanya di dalam aplikasi.** Email pengingat bisa ditambahkan nanti.

## 14. Kriteria penerimaan (ringkas)

- Pelanggan A tidak bisa mengakses data pelanggan B lewat cara apa pun (diuji otomatis).
- Admin bisa membuat pelanggan, mencatat pembayaran, dan masa aktif bertambah dengan riwayat yang benar. Pembayaran yang dibatalkan mengembalikan masa aktif.
- Pelanggan Starter tidak bisa menambah akun ke-4 dan melihat pesan yang jelas. Owner Pro bisa menambah anggota sampai kuota dan melihat pesan saat penuh.
- Setelah masa tenggang, semua aksi tulis ditolak di server, tetapi data tetap terlihat dan ekspor bisa.
- Mengganti dropdown akun di Dashboard mengubah status konten, target, grafik, dan 5 terbaik dan terburuk secara konsisten.
- Report yang diinput langsung muncul di grafik Report dan Dashboard.
- Calendar menampilkan semua akun, filter akun dan status bekerja, dan hitungan bulanan sesuai jumlah konten bertanggal.
- Impersonate: alasan wajib, banner terlihat, aksi sensitif diblokir, semua tercatat.
- Kedua tema tampil benar di seluruh layar, termasuk grafik dan kontrol bawaan browser.
- Orang yang belum pernah melihat kodenya bisa menemukan lokasi sebuah fitur lewat `docs/PETA-PROYEK.md`.
