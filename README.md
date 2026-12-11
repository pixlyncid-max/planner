# Content Planner

**Content Planner** adalah aplikasi web perencanaan dan evaluasi konten media sosial berbasis langganan (paket **Starter** dan **Pro**, siklus **Bulanan** atau **Tahunan**) dengan pemisahan data penuh per pelanggan (*workspace*). Pembayaran dicatat dan diperpanjang secara manual oleh admin.

Dibangun dengan **Laravel 12**, **Inertia.js**, **React (TypeScript strict)**, **Tailwind CSS**, dan **MySQL/MariaDB**.

---

## Fitur Utama

### Sisi Pelanggan
- **Dashboard:** ringkasan status konten, progres target posting mingguan & bulanan per akun, grafik tren performa, serta daftar 5 konten terbaik & terburuk.
- **Content Planner:** satu sumber data dengan tampilan **Tabel** dan **Papan** (*drag-and-drop*), validasi perpindahan status, serta tautan referensi/brief/design.
- **Calendar:** grid bulanan (mulai Senin), chip berwarna akun, geser tanggal, dan panel **Belum dijadwalkan**.
- **Checklist To Do:** tugas produksi dengan rentang tanggal, penanda terlambat otomatis, dan penugasan anggota tim (paket Pro).
- **Report:** pencatatan performa konten, hitung otomatis *engagement rate*, grafik tren & perbandingan akun/pilar dengan tabel alternatif.
- **Tim (khusus Owner Pro):** tambah/nonaktifkan/reset sandi anggota sesuai kuota paket (`included_members` + paket anggota tambahan).
- **Pemberitahuan & Ekspor Data:** pengingat masa aktif, pengumuman dari admin, serta ekspor JSON lengkap dan CSV (UTF-8 dengan BOM untuk Excel).
- **Tema Gelap & Terang:** pilihan **Ikuti sistem**, **Terang**, atau **Gelap** tersimpan per pengguna.

### Sisi Admin
- **Kelola Pengguna:** tambah pelanggan (opsional catat pembayaran awal), ubah paket/catatan, reset sandi, nonaktifkan, hapus lunak 30 hari.
- **Pembayaran & Perpanjangan:** dialog rincian otomatis, unggah bukti bayar privat, batalkan (void) dengan hitung ulang masa aktif, perpanjang gratis dengan alasan.
- **Paket & Harga:** atur batas pemakaian dan harga per siklus (tidak memengaruhi riwayat pembayaran lama).
- **Kupon & Voucher:** diskon persen, potongan nominal, atau bonus hari gratis dengan batas kuota & masa berlaku.
- **Ringkasan Bisnis:** pelanggan berbayar aktif, akan habis, pendapatan, MRR, churn, grafik 12 bulan, dan daftar perpanjangan terdekat.
- **Masuk Sebagai Pengguna (Impersonate):** mode **Hanya lihat** atau **Bisa ubah**, alasan wajib, banner peringatan, blokir aksi sensitif, timeout 30 menit.
- **Pengumuman, Log Aktivitas, & Pengaturan Sistem:** pengumuman bertarget, jejak audit lengkap, serta pengaturan masa tenggang, pengingat, dan kontak admin.

---

## Prasyarat

- **PHP** 8.2+ (atau **XAMPP** dengan PHP 8.2+ dan MariaDB 10.4+)
- **Composer**
- **Node.js** v20+ dan **npm**

---

## Instalasi Langkah demi Langkah (XAMPP)

1. **Buat database MariaDB**
   Jalankan Apache dan MySQL/MariaDB di XAMPP Control Panel, lalu buat database:
   ```sql
   CREATE DATABASE content_planner CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. **Install dependensi backend dan frontend**
   ```bash
   composer install
   npm install
   ```

3. **Salin dan atur `.env`**
   ```bash
   copy .env.example .env
   php artisan key:generate
   ```
   Buka `.env` dan sesuaikan variabel penting berikut:
   ```ini
   APP_NAME="Content Planner"
   APP_TIMEZONE=Asia/Jakarta
   APP_LOCALE=id

   DB_CONNECTION=mariadb
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=content_planner
   DB_USERNAME=root
   DB_PASSWORD=
   DB_CHARSET=utf8mb4
   DB_COLLATION=utf8mb4_unicode_ci

   # Akun admin awal yang dibuat oleh seeder
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=ganti-dengan-sandi-kuat

   # Cadangan database server (contoh XAMPP Windows)
   BACKUP_MYSQLDUMP_PATH=C:/xampp/mysql/bin/mysqldump.exe
   BACKUP_KEEP_FILES=14

   # Email (SMTP) untuk tautan Lupa kata sandi (opsional di lokal)
   MAIL_MAILER=smtp
   MAIL_HOST=sandbox.smtp.mailtrap.io
   MAIL_PORT=587
   MAIL_USERNAME=
   MAIL_PASSWORD=
   MAIL_FROM_ADDRESS=noreply@domainanda.com
   MAIL_FROM_NAME="${APP_NAME}"
   ```
   > **Kontak admin** (WhatsApp & email) untuk tombol *"Hubungi admin"* diatur langsung dari panel admin di menu **Pengaturan**.

4. **Migrasi dan isi data awal**
   ```bash
   php artisan migrate --seed
   ```
   Perintah ini membuat tabel, paket **Starter** & **Pro**, pengaturan sistem default, dan akun admin awal sesuai `.env`.

5. **Jalankan aplikasi**
   Buka dua terminal di folder proyek:
   ```bash
   php artisan serve
   ```
   ```bash
   npm run dev
   ```
   Buka `http://127.0.0.1:8000` dan masuk dengan akun admin di `.env`.

---

## Menjalankan Scheduler Harian

- **Windows (Task Scheduler):** jadwalkan `C:\xampp\php\php.exe` dengan argumen `artisan schedule:run` setiap menit di direktori proyek.
- **Linux (`cron`):**
  ```cron
  * * * * * cd /path/ke/planner-app && php artisan schedule:run >> /dev/null 2>&1
  ```
Panduan lengkap cadangan & pemulihan database tersedia di [docs/PANDUAN-ADMIN.md](docs/PANDUAN-ADMIN.md).

---

## Menjalankan Pengujian

```bash
php artisan test
```
Untuk memeriksa format kode PHP dan tipe TypeScript:
```bash
.\vendor\bin\pint --test
npx tsc --noEmit
npm run build
```

---

## Dokumentasi Lainnya

- [docs/PETA-PROYEK.md](docs/PETA-PROYEK.md) — Peta lokasi file per fitur dalam bahasa sehari-hari.
- [docs/PANDUAN-ADMIN.md](docs/PANDUAN-ADMIN.md) — Panduan tugas harian untuk admin non-programmer.
- [docs/DEPLOY.md](docs/DEPLOY.md) — Panduan memindahkan aplikasi ke server hosting.
- [docs/ANDROID-PLAYSTORE.md](docs/ANDROID-PLAYSTORE.md) — Panduan PWA & pengemasan ke Google Play Store (TWA).
