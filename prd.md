# PRD — Content Planner (Produk Langganan)

Aplikasi perencanaan konten media sosial yang dijual ke publik dengan langganan bulanan dan tahunan. Semua pengelolaan pelanggan dan pembayaran dilakukan manual oleh admin.

| | |
|---|---|
| Status | Draf 3 (UI baru glassmorphism dan pixel art, versi Android, pendaftaran dengan kode redeem) |
| Stack | Laravel + Inertia + React (TypeScript), MySQL/MariaDB (XAMPP), Tailwind CSS |
| Platform | Web responsif dan **Android** (PWA yang bisa dipasang, opsional dikemas untuk Google Play). Satu codebase |
| Tema | Gelap dan terang dengan gaya minimalis, glassmorphism hijau mint, dan ilustrasi pixel art. Bisa ikut sistem |
| Model bisnis | Langganan prabayar, paket Starter dan Pro, siklus bulanan dan tahunan |
| Pembayaran | Manual. Tanpa payment gateway. Admin mencatat pembayaran dan memperpanjang |
| Pendaftaran | Daftar mandiri **hanya dengan kode redeem dari admin** (sekali pakai). Admin juga tetap bisa membuat akun manual |

Dokumen terkait: `database.md` (skema MySQL), `design.md` (desain antarmuka), `prompts.md` (urutan prompt pengerjaan).

---

## 0. Kondisi proyek saat ini

Sudah ada dan **tidak dibuat ulang**: login dan panel admin "Kelola pengguna" (cari, tambah pengguna, ringkasan Total/Aktif/Kedaluwarsa, kolom paket, masa aktif, jumlah akun dan konten, tombol +1 Bulan, +1 Tahun, Ubah, Nonaktifkan, Hapus).

Desain antarmuka baru untuk web dan Android sudah dibuat dan menjadi acuan visual (lihat `design.md`). Halaman login yang ada saat ini (tanpa tautan daftar) akan diganti sesuai bagian 4.0.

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

### 3.6 Kode redeem (token pendaftaran)
- Pelanggan baru mendaftar sendiri, tetapi **hanya dengan kode redeem yang dibuat admin**. Tanpa kode yang valid, akun tidak bisa dibuat.
- **Satu kode untuk satu pendaftaran.** Setelah dipakai, kode **hangus** dan tidak bisa dipakai siapa pun lagi. Satu pengguna hanya bisa mendaftar dengan satu kode (email dan username unik).
- Kode membawa paketnya: paket (Starter atau Pro), siklus, jumlah periode, dan paket anggota tambahan. Saat ditebus, workspace dibuat dengan paket itu dan masa aktif dimulai pada **hari penebusan**.
- Kode bisa diberi batas waktu penebusan dan bisa dicabut admin selama belum dipakai.
- Kode hanya untuk pendaftaran awal. Perpanjangan tetap lewat pencatatan pembayaran oleh admin. Anggota tim Pro dibuat langsung oleh Owner dan tidak memakai kode.
- Pembayaran bisa dicatat admin saat kode dibuat, sehingga pendapatan tercatat walaupun kode belum ditebus.

## 4. Fitur pelanggan

### 4.0 Masuk, daftar, dan lupa kata sandi
Desain visual ada di `design.md` bagian 7. **Tidak ada login Google atau Apple.**
- **L1 Masuk:** kolom **Email atau username**, **Kata sandi** (tombol Lihat), kotak **Ingat saya**, tautan **Lupa kata sandi?**, tombol **Masuk Sekarang**. Semua kegagalan memakai pesan yang sama ("Email, username, atau kata sandi salah"). Ada batas percobaan login.
- **L2** Di bawah tombol masuk: **"Belum punya akun? Buat akun"** menuju halaman Daftar.
- **L3 Daftar, langkah 1 (Kode redeem):** satu kolom kode berformat `CP-XXXX-XXXX-XXXX` (otomatis huruf besar, spasi dan tanda hubung berlebih diabaikan) dan tombol **Cek kode**. Bila valid, tampil ringkasan "Kode valid: Paket Pro, Bulanan, 1 bulan" lalu lanjut. Bila tidak, pesan seragam "Kode tidak valid atau sudah dipakai. Hubungi admin bila Anda yakin kode ini benar." (tidak membedakan salah, terpakai, kedaluwarsa, atau dicabut). Tersedia tautan "Belum punya kode? Hubungi admin".
- **L4 Daftar, langkah 2 (Data akun):** nama lengkap, nama usaha atau brand (opsional, default nama lengkap), **username** (3 sampai 30 karakter: huruf kecil, angka, titik, garis bawah; unik tanpa membedakan huruf), email (unik), kata sandi (minimal 8 karakter, dengan indikator kekuatan) dan konfirmasi, serta centang setuju syarat layanan dan kebijakan privasi.
- **L5 Kirim:** dalam satu transaksi database, server mengunci kode, memeriksa ulang masih tersedia, membuat workspace (paket dari kode), pengguna Owner, periode langganan (mulai hari ini), menghubungkan pembayaran terkait, menandai kode **Terpakai**, dan mencatat log. Pengguna langsung masuk dan diarahkan ke Dashboard dengan kartu "Mulai di sini". Bila kode ternyata dipakai orang lain pada saat yang sama, pengguna kembali ke langkah 1 dengan pesan seragam.
- **L6 Keamanan penebusan:** batas percobaan kode salah (default 5 kali per 10 menit per alamat IP), jeda yang meningkat, setiap percobaan gagal tercatat di log. Kode dibuat acak secara kriptografis dan cukup panjang agar tidak bisa ditebak.
- **L7 Lupa kata sandi:** isi email atau username, sistem mengirim tautan reset ke email terdaftar (berlaku 60 menit) dengan pesan netral yang tidak membocorkan apakah akun ada. Butuh pengaturan email (SMTP) di server. Bila SMTP belum diatur, halaman menampilkan "Hubungi admin" dan admin bisa mereset sandi dari panel.
- **L8** Admin dapat menutup pendaftaran sementara lewat Pengaturan sistem. Saat ditutup, halaman Daftar menampilkan "Pendaftaran sedang ditutup. Hubungi admin."

### 4.1 Dashboard
Filter **dropdown akun** di kanan atas ("Semua akun" atau satu akun). Semua blok mengikuti pilihan ini.

- **D1 Status konten.** Lima kartu (Ide, Produksi, Review, Terjadwal, Terbit), masing-masing dengan ikon pixel art status, jumlah konten, dan persentase dari total. Klik satu kartu membuka Content Planner terfilter ke status itu (kartu terpilih diberi bingkai hijau bercahaya).
- **D2 Target posting.** Satu kartu berisi baris **Mingguan** dan **Bulanan** untuk setiap akun, contoh "Konsultan Borneo (Instagram) - Mingguan 0/3" dan "- Bulanan 0/12", dengan bar progres. "Semua akun" menampilkan semua akun yang punya target. Satu akun hanya menampilkan dua barisnya. Konten yang terhitung: berstatus Terjadwal atau Terbit dengan tanggal tayang di periode itu.
- **D3 Grafik performa.** Garis tren dari data Report: pilih metrik (jangkauan, tayangan, interaksi, engagement rate) dan periode (7, 30, 90 hari). Ada ringkasan angka total periode dan perbandingan dengan periode sebelumnya.
- **D4 Konten terbaik dan terburuk.** Dua daftar, masing-masing 5 konten, berdasarkan engagement rate (metrik bisa diganti: jangkauan atau tayangan) pada periode yang sama dengan D3. Hanya konten yang punya data Report. Dropdown metrik berada di judul bagian "Peringkat konten" (default Engagement rate).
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
- **T7** Tombol **Dari template** membuat banyak tugas sekaligus dari Template checklist (bagian 4.9).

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
- **C7** Tombol **Buat checklist produksi** pada konten membuka alur "terapkan template" dengan tanggal tayang konten sebagai acuan (bagian 4.9).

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

### 4.8 Akun media sosial (halaman sendiri)
- **P3** Daftar, tambah, ubah, dan arsipkan akun: nama, platform, warna, target mingguan, target bulanan. Tampilan kartu dengan ikon platform, warna akun, dan progres target saat ini.
- **P3a** Batas jumlah akun mengikuti paket (bagian 3.4).

### 4.9 Pilar konten dan Template checklist

**Pilar konten (halaman sendiri)**
- **P4** Tambah, ubah nama dan warna, arsipkan pilar. Menampilkan jumlah konten per pilar.

**Template checklist (halaman sendiri)**
- **TC1** Daftar template: nama, deskripsi, tipe konten (opsional, sebagai saran), jumlah langkah. Tambah, ubah, duplikat, arsipkan.
- **TC2** Setiap template berisi langkah: judul, **mulai** dan **selesai** dalam hitungan hari relatif terhadap **tanggal acuan** (contoh "Tulis naskah: H-6 sampai H-5", "Editing: H-3 sampai H-2", "Tayang: H-0"). Langkah bisa diurutkan dengan seret.
- **TC3** Setiap workspace baru otomatis mendapat template bawaan (Reels, Carousel, Feed, Story, Video, Thread) yang boleh diubah atau dihapus.
- **TC4 Terapkan template:** dari Checklist To Do ("Dari template") atau dari konten ("Buat checklist produksi"). Pilih template, pilih konten (tanggal tayangnya menjadi acuan) atau isi tanggal acuan manual, lihat pratinjau tanggal tiap tugas, lalu buat. Tugas dibuat berstatus Belum mulai dan terkait ke konten dan akunnya.
- **TC5** Bila konten belum punya tanggal tayang, tanggal acuan wajib diisi manual. Tugas yang tanggalnya sudah lewat tetap dibuat dan diberi penanda.
- **TC6** Mengubah template tidak mengubah tugas yang sudah dibuat sebelumnya.

### 4.10 Pengaturan
- **P1 Profil:** nama, username, email, ganti sandi.
- **P2 Tampilan:** **Tema** (Ikuti sistem, Terang, Gelap) dan **Efek visual** (Penuh atau Hemat). Mode Hemat mematikan blur kaca, cahaya, dan animasi maskot supaya ringan di HP lama.
- **P5 Info paket** (Owner): paket, siklus, masa aktif, batas pemakaian ("2 dari 3 akun"), kontak admin.
- **P6 Ekspor data** (Owner): unduh semua data workspace sebagai JSON atau konten sebagai CSV. Tetap bisa dilakukan saat mode baca saja.

## 5. Fitur admin

Panel admin memakai tampilan yang sudah ada. Navigasi atas: Pengguna, **Token**, Pembayaran, Paket dan harga, Kupon, Ringkasan, Pengumuman, Log aktivitas, Pengaturan.

### 5.1 Sudah ada (disesuaikan)
Daftar pengguna, cari, ringkasan jumlah, tombol aksi per pengguna. Penyesuaian di bagian 11.

### 5.2 Pelanggan
- **A1 Tambah pelanggan manual** (jalur lain selain token, lihat 5.11): nama, username, email, sandi awal (dibuat admin), paket, siklus, tanggal mulai, masa aktif, paket anggota tambahan (Pro). Opsi "catat pembayaran awal" sekaligus.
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
- **A22** Rincian pelanggan per paket dan siklus. Kartu token (A35).

### 5.8 Log aktivitas
- **A23** Daftar kejadian dengan filter pelanggan, pengguna, jenis kejadian, dan tanggal.
- **A24** Yang dicatat: login dan login gagal, pendaftaran dan penebusan token, token dibuat dan dicabut, percobaan kode gagal, perubahan langganan dan pembayaran, aksi admin, impersonate, perubahan tim, ekspor data, penghapusan data. Perubahan konten harian tidak dicatat.

### 5.9 Pengumuman
- **A25** Judul, isi, tingkat (Info atau Penting), target (semua pelanggan, paket tertentu, atau pelanggan tertentu), tampil dari dan sampai tanggal, aktif atau tidak.
- **A26** Pelanggan menerimanya di Pemberitahuan (dan banner bila Penting). Admin melihat berapa pengguna yang sudah membaca.

### 5.10 Pengaturan sistem
- **A27** Hari pemberitahuan sebelum habis (default 7, 3, 1, 0), lama masa tenggang (default 3 hari), ambang "akan habis" di ringkasan (default 30 hari), kontak admin (WhatsApp dan email) untuk tombol "hubungi admin", **buka atau tutup pendaftaran**, dan batas percobaan kode redeem.

### 5.11 Token pendaftaran (kode redeem)
- **A28 Buat token:** paket, siklus, jumlah periode, paket anggota tambahan (Pro), **jumlah token** (1 sampai 100 sekaligus), label atau catatan (misal nama pembeli), batas waktu penebusan (opsional), dan opsi **catat pembayaran** (nominal dihitung otomatis dari harga dan kupon, metode, tanggal bayar).
- **A29 Format kode:** `CP-XXXX-XXXX-XXXX`, huruf besar dan angka tanpa karakter yang mudah tertukar (tanpa 0, O, 1, I, L). Dibuat acak secara kriptografis.
- **A30 Daftar token:** kode (tombol salin), paket dan siklus, jumlah periode, label, status (**Tersedia**, **Terpakai**, **Kedaluwarsa**, **Dicabut**), dipakai oleh (nama, email, tautan ke pelanggan), tanggal dipakai, berlaku sampai. Filter status, pencarian kode dan label, ekspor CSV untuk token yang dibuat bersamaan.
- **A31 Cabut token:** hanya untuk yang masih Tersedia, dengan alasan. Bila token punya pembayaran yang belum ditebus, admin ditanya apakah pembayarannya ikut dibatalkan.
- **A32 Sekali pakai:** setelah ditebus, token berstatus Terpakai (hangus) selamanya dan tidak bisa diaktifkan lagi. Token yang sudah dipakai tidak bisa dicabut atau diubah.
- **A33 Salin pesan:** tombol yang menghasilkan teks siap kirim, contoh "Kode redeem Content Planner Anda: CP-... Paket Pro Bulanan (1 bulan). Daftar di https://.../daftar".
- **A34** Diskon diberikan dengan menerapkan kupon saat token dibuat (bersama pencatatan pembayaran). Pelanggan tidak memasukkan kupon saat daftar.
- **A35** Kartu ringkasan token di tab Token dan Ringkasan: tersedia, terpakai, kedaluwarsa, dicabut.
- **A36** Setiap pembuatan, penebusan, pencabutan, dan percobaan gagal tercatat di Log aktivitas.

## 6. Tampilan, platform, dan struktur aplikasi

**Gaya visual:** minimalis dengan permukaan kaca (glassmorphism) berwarna hijau mint, ikon status dan ilustrasi bergaya pixel art, serta maskot kucing pixel. Pixel art hanya untuk ikon dan ilustrasi, bukan untuk teks. Detail di `design.md`.

**Tema:** gelap, terang, atau ikuti sistem (default ikuti sistem), disimpan di profil dan diterapkan sebelum halaman tampil (tanpa kedipan). **Efek visual** Penuh atau Hemat untuk performa dan kenyamanan. Semua warna lewat token.

**Platform**
- **Web responsif** untuk desktop dan HP dengan satu codebase.
- **Android** berupa aplikasi web progresif (PWA) yang bisa dipasang ke layar utama, dengan tata letak khusus layar kecil: bilah atas, navigasi bawah 5 menu, tombol "+" mengambang, kartu status yang bisa digeser. Bisa dikemas untuk Google Play lewat Trusted Web Activity. Membutuhkan domain HTTPS, jadi tidak bisa diuji sebagai aplikasi terpasang dari XAMPP lokal.
- Fitur yang butuh aplikasi native penuh (notifikasi push native, widget) tidak termasuk. Bila nanti dibutuhkan, dibuat API versi 1 dan klien terpisah.

**Navigasi web (sidebar, dikelompokkan)**
- Utama: Dashboard, Content Planner, Calendar, Checklist To Do, Report
- Kelola: Akun media sosial, Pilar konten, Template checklist
- Lainnya: Tim (Owner paket Pro), Pengaturan

**Navigasi Android (bilah bawah, 5 menu):** Dashboard, Calendar, Checklist To Do, Content Planner, Pengaturan. Menu lain (Report, Akun media sosial, Pilar konten, Template checklist, Tim) berada di halaman Pengaturan pada bagian "Lainnya". Tombol "+" mengambang membuka aksi cepat: Konten baru, Report baru, Tugas baru.

Header di semua ukuran: judul halaman, dropdown akun, lonceng pemberitahuan, menu pengguna.

**Mudah dirawat**
- Backend dan frontend disusun **per fitur** (lihat bagian 10).
- Aturan bisnis hanya ada di Action class, tidak di controller dan tidak di komponen React.
- Satu set komponen antarmuka dipakai di semua halaman. Ilustrasi pixel art dipanggil lewat satu komponen (`PixelIcon`, `Mascot`) sehingga mudah diganti.
- Nama kode bahasa Inggris, teks antarmuka bahasa Indonesia.
- Dokumentasi: `README.md`, `docs/PETA-PROYEK.md` ("kalau mau ubah X, buka file Y"), `docs/PANDUAN-ADMIN.md`.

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
10. **Kode redeem sekali pakai.** Penebusan dilakukan di server dalam satu transaksi dengan penguncian baris. Status Terpakai tidak bisa kembali ke Tersedia. Dua permintaan bersamaan untuk kode yang sama menghasilkan tepat satu akun.
11. **Satu pengguna, satu kode.** Email dan username unik. Satu workspace tercipta dari tepat satu kode.
12. **Respons pendaftaran seragam** untuk kode salah, terpakai, kedaluwarsa, dan dicabut, agar kode tidak bisa dites untuk mengetahui statusnya.
13. **Login** menerima email atau username tanpa membedakan huruf besar dan kecil.
14. **Template checklist:** tanggal tugas dihitung dari tanggal acuan saat diterapkan. Mengubah template kemudian tidak mengubah tugas yang sudah ada.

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
- **Keamanan pendaftaran:** pembatasan percobaan kode, pesan seragam, log percobaan gagal, transaksi dan penguncian baris pada penebusan, reset sandi dengan tautan sekali pakai berumur pendek.
- **Kinerja tampilan:** efek kaca (blur) hanya pada permukaan tingkat atas (sidebar, kartu utama, modal), tidak pada setiap baris atau chip. Mode Hemat menonaktifkan blur dan cahaya. Hormati `prefers-reduced-motion` dan `prefers-reduced-transparency`. Diuji di HP Android kelas menengah.
- **PWA:** manifest dan ikon, service worker untuk cangkang aplikasi dan halaman offline, data tidak disimpan offline.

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
    Auth/                   masuk, daftar dengan kode redeem, lupa sandi
    Accounts/               akun media sosial
    Pillars/
    ChecklistTemplates/
    Team/
    Notifications/
    Settings/
    Billing/                bagian pelanggan: info paket, batas
    Admin/
      Customers/ Tokens/ Payments/ Plans/ Coupons/ Impersonation/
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
| Tema gelap datar | Dua tema dengan token baru: kaca hijau mint, efek penuh atau hemat (`design.md`). Admin ikut token baru tanpa maskot |
| Halaman login tanpa tautan daftar | Diganti sesuai bagian 4.0: masuk dengan email atau username, daftar dengan kode redeem, lupa sandi |
| Pengguna tanpa username | Tambah kolom username unik. Pengguna lama diisi dari bagian lokal email |
| Tombol "Tambah pengguna" di admin | Dipertahankan sebagai jalur manual. Tambah tab **Token** |
| Pengaturan satu halaman | Akun media sosial, Pilar konten, dan Template checklist menjadi halaman menu sendiri |

## 12. Rencana fase

| Fase | Isi |
|---|---|
| 1 | Audit proyek, skema tenant, paket, token, dan template, pengujian isolasi |
| 2 | Tema glass dan pixel art, kit komponen, kerangka layout web |
| 3 | Masuk, daftar dengan kode redeem, lupa sandi, dan halaman Token di admin |
| 4 | Akun media sosial, Pilar konten, Template checklist, Pengaturan |
| 5 | Content Planner |
| 6 | Calendar |
| 7 | Report dan grafik |
| 8 | Dashboard |
| 9 | Checklist To Do dan penerapan template |
| 10 | Langganan sisi pelanggan: batas paket, mode baca saja, Pemberitahuan, Tim |
| 11 | Admin: pelanggan, paket dan harga, pembayaran (termasuk pembayaran token), kupon, ringkasan, pengumuman, pengaturan |
| 12 | Admin: impersonate dan log aktivitas |
| 13 | Ekspor data dan cadangan |
| 14 | Android: tata letak layar kecil, PWA, paket untuk Google Play |
| 15 | Audit keamanan, aksesibilitas, poles, dokumentasi |

Alasan urutan: kode redeem dan pendaftaran dibangun lebih awal agar pelanggan nyata bisa dibuat sejak fitur inti siap diuji. Dashboard bergantung pada Content Planner dan Report. Batas paket diuji setelah fitur inti ada.

## 13. Asumsi dan pertanyaan terbuka

Hal berikut kuputuskan sendiri agar dokumen bisa berjalan. Mohon dikonfirmasi atau dikoreksi.

1. **Android = PWA.** Aplikasi Android berupa web yang dipasang (satu codebase dengan web), bisa dikemas ke Google Play lewat Trusted Web Activity. Bukan aplikasi native terpisah. Bila kamu ingin native penuh (React Native atau lainnya), perlu API baru dan klien terpisah, dan itu menambah pekerjaan cukup besar.
2. **Target posting** adalah target mingguan dan bulanan per akun (dikonfirmasi oleh desain baru).
3. **Anggota bawaan Pro 5 orang** dihitung di luar Owner (total 6 pengguna).
4. **Peran Member** sama untuk semua anggota dan bisa mengubah semua data kecuali tim dan paket.
5. **Satu akun = satu platform.** Platform di form konten terisi otomatis dari akun.
6. **Satu link** per jenis (referensi, brief, design).
7. **Checklist produksi per konten dari draf lama diganti** oleh Checklist To Do dan Template checklist.
8. **Setelah paket habis:** masa tenggang 3 hari lalu baca saja. Bisa diatur admin.
9. **Batas Starter dan Pro** pada bagian 3.1 hanya contoh.
10. **Ekspor ada, impor data ditunda.**
11. **Kupon diterapkan admin** saat membuat token atau mencatat pembayaran, bukan diisi pelanggan saat daftar.
12. **Data report diinput manual.** Tidak ada integrasi API platform.
13. **Log aktivitas** hanya kejadian penting. **Pemberitahuan** hanya di dalam aplikasi.
14. **Username baru.** Login memakai email atau username (sesuai desain baru), jadi pengguna perlu username.
15. **Lupa kata sandi lewat email** membutuhkan SMTP di server. Tanpa SMTP, pelanggan menghubungi admin.
16. **Tanpa verifikasi email saat daftar.** Kode redeem dianggap bukti pembelian.
17. **Periode grafik 7, 30, 90 hari.** Desain menampilkan "50", kuanggap salah ketik.
18. **Urutan menu dikelompokkan** (Utama, Kelola, Lainnya), berbeda dari urutan di gambar desain yang menaruh Pengaturan di tengah.
19. **Warna status baru** mengikuti palet hijau: Ide kuning, Produksi oranye, Review biru muda, Terjadwal ungu, Terbit koral. Bisa diubah.
20. **Admin** otomatis ikut warna dan komponen baru, tanpa maskot dan dengan efek hemat. Beri tahu bila admin harus tetap seperti sekarang.
21. **Kode redeem** hanya untuk pendaftaran awal, tidak untuk perpanjangan.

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
- Kode redeem hanya bisa ditebus sekali, bahkan saat dua permintaan masuk bersamaan (diuji paralel). Kode yang sudah dipakai ditolak dengan pesan seragam.
- Pendaftaran tanpa kode valid tidak membuat akun apa pun. Satu pengguna tidak bisa mendaftar dua kali dengan kode berbeda memakai email atau username yang sama.
- Halaman login tidak menampilkan Google atau Apple, dan bisa dipakai masuk dengan email maupun username.
- Admin bisa membuat token (satu atau banyak), melihat statusnya, mencabutnya, dan menyalin pesan siap kirim.
- Template checklist menghasilkan tugas dengan tanggal yang benar dari tanggal acuan.
- Di layar Android: bilah bawah 5 menu, tombol "+" mengambang, kartu status bisa digeser. Aplikasi bisa dipasang sebagai PWA. Mode Hemat menghilangkan blur dan cahaya.

---

## 15. Status Implementasi & Catatan Penyimpangan

Seluruh fitur inti pada Bagian 3�11 (Login & Kode Redeem, Dashboard, Checklist To Do & Template, Calendar, Content Planner, Report & Engagement Rate, Pemberitahuan, Tim Pro, Akun, Pilar, Pengaturan & Ekspor, Panel Admin lengkap, Impersonate & Log Aktivitas, serta Android MobileLayout & PWA) telah diimplementasikan dan teruji.

Catatan penyimpangan / pelengkap:
- **Impor JSON (DataImporter)** yang berasal dari fondasi awal tetap dipertahankan di tab Data (hanya Owner, diblokir saat mode baca saja) di samping ekspor JSON & CSV.
- **Halaman offline PWA (/offline)** dirender via Blade mandiri ringan agar tidak bergantung pada bundel JS saat offline.

