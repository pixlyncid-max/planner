# Panduan Deploy — Dari XAMPP ke Hosting

Panduan langkah demi langkah memindahkan aplikasi **Content Planner** dari pengembangan lokal (XAMPP) ke server produksi. Bagian yang ditandai **[Bergantung Hosting]** perlu disesuaikan dengan panel atau penyedia hosting yang Anda pilih (VPS, cPanel, Hostinger, dll.).

---

## 1. Persiapan Build Aset (di Lokal atau CI)

1. Pastikan seluruh kode frontend terbaru sudah dibundel:
   ```bash
   npm ci
   npm run build
   ```
   Pastikan folder `public/build/` berisi file aset terbaru dan `manifest.json`.
2. Pastikan dependensi PHP produksi terpasang:
   ```bash
   composer install --no-dev --optimize-autoloader
   ```

---

## 2. Konfigurasi Lingkungan (`.env`) di Server

1. Salin `.env.example` menjadi `.env` di server dan sesuaikan:
   ```ini
   APP_NAME="Content Planner"
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://domainanda.com
   APP_TIMEZONE=Asia/Jakarta
   APP_LOCALE=id

   DB_CONNECTION=mariadb
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=nama_db_produksi
   DB_USERNAME=user_db_produksi
   DB_PASSWORD=sandi_db_yang_kuat
   DB_CHARSET=utf8mb4
   DB_COLLATION=utf8mb4_unicode_ci

   # Ganti kredensial admin awal sebelum seed pertama kali!
   ADMIN_EMAIL=admin@domainanda.com
   ADMIN_PASSWORD=sandi-admin-produksi-yang-kuat

   # [Bergantung Hosting] Sesuaikan path binary mysqldump di server
   BACKUP_MYSQLDUMP_PATH=mysqldump
   BACKUP_KEEP_FILES=14

   # [Bergantung Hosting] Konfigurasi SMTP untuk email Lupa kata sandi
   MAIL_MAILER=smtp
   MAIL_HOST=smtp.domainanda.com
   MAIL_PORT=587
   MAIL_USERNAME=noreply@domainanda.com
   MAIL_PASSWORD=sandi-smtp-anda
   MAIL_FROM_ADDRESS=noreply@domainanda.com
   MAIL_FROM_NAME="${APP_NAME}"
   ```
2. Buat kunci enkripsi aplikasi (sekali saja saat instalasi pertama):
   ```bash
   php artisan key:generate --force
   ```

---

## 3. Struktur Folder Web & HTTPS **[Bergantung Hosting]**

- **VPS / Nginx / Apache dengan akses DocumentRoot:** arahkan `DocumentRoot` / `root` domain langsung ke folder `public/` agar `.env`, `storage/`, dan `app/` tidak pernah bisa diakses dari internet.
- **Shared Hosting (cPanel / Hostinger `public_html`):** jika domain harus menunjuk ke root proyek, pastikan `.htaccess` dan `index.php` di root memblokir akses ke `.env`, `storage/`, `vendor/`, dan direktori internal Laravel.
- **HTTPS:** aktifkan sertifikat SSL (Let's Encrypt / Cloudflare / AutoSSL) dan pastikan `APP_URL` menggunakan `https://`.

---

## 4. Migrasi Database & Data Awal

1. Jalankan migrasi pada database produksi yang masih kosong:
   ```bash
   php artisan migrate --force
   ```
2. Isi paket dasar (**Starter** & **Pro**), pengaturan default, dan akun admin awal:
   ```bash
   php artisan db:seed --class=PlanSeeder --force
   php artisan db:seed --class=AppSettingSeeder --force
   php artisan db:seed --class=AdminUserSeeder --force
   ```
   > **Penting:** Jangan menjalankan `DemoDataSeeder` di server produksi. Setelah login pertama kali, segera ganti sandi admin jika masih memakai sandi sementara.

---

## 5. Izin Folder & Optimasi Cache

1. Pastikan web server memiliki izin tulis pada `storage/` dan `bootstrap/cache/` **[Bergantung Hosting]**:
   ```bash
   chmod -R 775 storage bootstrap/cache
   ```
2. Aktifkan cache konfigurasi, rute, dan view:
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```
   *(Setiap kali mengubah `.env`, jalankan ulang `php artisan config:cache`.)*

---

## 6. Lokasi Cadangan & Bukti Bayar (Di Luar Folder Web)

- Cadangan database (`backup:database`) disimpan di `storage/app/backups/` dan bukti bayar pelanggan disimpan di disk privat `storage/app/private/payment-proofs/` (hanya dapat diunduh lewat endpoint admin `/admin/payments/{payment}/proof`).
- Pastikan direktori `storage/` **tidak** di-symlink ke `public/` (`storage:link` tidak diperlukan untuk bukti bayar atau cadangan).

---

## 7. Menjalankan Scheduler di Server **[Bergantung Hosting]**

Tambahkan cron job berikut melalui **Cron Jobs** di cPanel/Hostinger atau `crontab -e` di VPS:

```cron
* * * * * cd /path/ke/planner-app && php artisan schedule:run >> /dev/null 2>&1
```

Scheduler ini otomatis menjalankan:
- `backup:database` (cadangan database harian + rotasi)
- `planner:send-subscription-notifications` (notifikasi masa aktif)
- `workspaces:purge` (pembersihan pelanggan terhapus lunak lewat batas hari)
- `contents:purge-trashed` (pembersihan konten terhapus lebih dari 30 hari)

---

## 8. Domain HTTPS untuk PWA & Google Play Store

- PWA (tombol **Pasang aplikasi** dan service worker `/sw.js`) serta Trusted Web Activity (TWA) untuk Play Store **wajib** berjalan di domain publik ber-HTTPS yang valid (bukan XAMPP lokal).
- Ikuti langkah pengemasan dan verifikasi `.well-known/assetlinks.json` di [docs/ANDROID-PLAYSTORE.md](ANDROID-PLAYSTORE.md).
