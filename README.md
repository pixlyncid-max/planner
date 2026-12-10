# Content Planner

Aplikasi perencanaan konten media sosial untuk satu pengguna dengan satu sumber data dan tiga tampilan (**Tabel**, **Papan**, dan **Kalender**). Dibangun dengan Laravel 12, Inertia.js, React (TypeScript strict), Tailwind CSS, dan MariaDB.

## Fitur utama

- **Multi-akun dengan identitas warna:** kelola beberapa akun media sosial (`Instagram`, `TikTok`, `LinkedIn`, `Facebook`, `YouTube`, `X`, `Threads`), filter tampilan per akun, dan arsipkan akun tanpa menghapus konten lama.
- **Tiga tampilan terpadu:**
  - **Tabel:** daftar konten urut tanggal tayang menaik, pengurutan per kolom, progres checklist, dan tautan aset ringkas.
  - **Papan:** 5 kolom status (`Ide`, `Produksi`, `Review`, `Terjadwal`, `Terbit`) dengan drag-and-drop (`dnd-kit`), dukungan keyboard, dan validasi aturan perpindahan status.
  - **Kalender:** grid bulanan mulai Senin, klik tanggal kosong untuk membuat konten, geser chip antar tanggal, serta panel **Belum dijadwalkan**.
- **Checklist produksi & template:** item checklist terisi otomatis dari template sesuai format saat konten dibuat; kelola template per format di `/pengaturan`.
- **Target mingguan & ringkasan pilar:** pantau target posting mingguan (`Terjadwal`/`Terbit` Senin–Minggu) di sidebar dan ringkasan bulanan per pilar di `/pilar`.
- **Ekspor, impor, & cadangan otomatis:** unduh JSON lengkap atau CSV (UTF-8 dengan BOM untuk Excel), impor mode **Gabung** atau **Ganti semua** dengan pratinjau, serta perintah cadangan harian `planner:backup`.

---

## Prasyarat

- **XAMPP** (PHP 8.2+ dan MariaDB 10.4+)
- **Composer**
- **Node.js** (v20+) dan **npm**

---

## Instalasi di XAMPP (dari nol)

1. **Siapkan database MariaDB**
   Jalankan Apache dan MySQL/MariaDB di XAMPP Control Panel, lalu buat database `content_planner`:
   ```sql
   CREATE DATABASE content_planner CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. **Install dependensi backend dan frontend**
   ```bash
   composer install
   npm install
   ```

3. **Konfigurasi `.env`**
   Salin file contoh lalu buat application key:
   ```bash
   copy .env.example .env
   php artisan key:generate
   ```
   Buka `.env` dan pastikan pengaturan berikut sesuai lingkungan Anda:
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

   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=ganti-dengan-sandi-kuat
   ```

4. **Migrasi dan seed data awal**
   ```bash
   php artisan migrate --seed
   ```
   Perintah ini membuat pengguna admin (sesuai `ADMIN_EMAIL` & `ADMIN_PASSWORD`), 3 akun contoh, 5 pilar, template checklist per format, dan 7 konten contoh.

5. **Jalankan aplikasi**
   Buka dua terminal di root proyek:
   ```bash
   php artisan serve
   ```
   ```bash
   npm run dev
   ```
   Buka `http://127.0.0.1:8000` dan masuk menggunakan kredensial admin di `.env`.

---

## Cadangan, Pemulihan, & Scheduler

### Cadangan manual & rotasi
```bash
php artisan planner:backup
```
Perintah ini menyimpan snapshot JSON lengkap ke `storage/app/backups/content-planner-YYYY-MM-DD-HHmmss.json` dan mempertahankan 14 file terbaru.

### Pemulihan dari file JSON
1. Masuk ke halaman `/pengaturan` -> bagian **Data**.
2. Pilih file `.json` cadangan untuk melihat pratinjau jumlah akun, pilar, konten, checklist, dan template.
3. Pilih mode **Gabung** (menambah data baru dan melewati duplikat) atau **Ganti semua** (menghapus seluruh data lalu mengisi ulang dari file dalam satu transaksi database).

### Menjalankan scheduler harian
- **Windows (Task Scheduler):** buat task yang menjalankan `C:\xampp\php\php.exe` dengan argumen `C:\xampp\htdocs\planner-app\artisan schedule:run` setiap menit (atau harian).
- **Linux (`cron`):** tambahkan entri berikut ke `crontab -e`:
  ```cron
  * * * * * cd /path/to/planner-app && php artisan schedule:run >> /dev/null 2>&1
  ```

---

## Pengujian & Pemeriksaan Kode

```bash
php artisan test
npx tsc --noEmit
./vendor/bin/pint --test
```

---

## Struktur Kode

```text
app/
  Actions/
    Accounts/ArchiveAccount.php        # Arsip akun tanpa menghapus konten
    Contents/ApplyChecklistTemplate.php# Salin template checklist saat konten dibuat
    Contents/MoveContentToStatus.php   # Pusat aturan perpindahan status & posisi papan
  Console/Commands/
    BackupPlannerData.php              # Perintah artisan planner:backup
  Enums/                               # Backed enum: ContentStatus, ContentFormat, Platform
  Http/
    Controllers/                       # Controller tipis (delegasi ke Form Request & Action/Service)
    Requests/                          # Validasi input dan pesan galat berbahasa Indonesia
    Resources/                         # Transformasi data ke Inertia/React
  Models/                              # Eloquent model, relasi, casting, dan query scope
  Services/
    WeeklyTargetProgress.php           # Hitung target mingguan (Senin-Minggu) di database
    DataExporter.php                   # Ekspor JSON dan CSV (UTF-8 BOM)
    DataImporter.php                   # Pratinjau & impor transaksional (Gabung / Ganti semua)

resources/js/
  styles/tokens.css                    # Seluruh CSS variables dark theme & rumus chip
  Components/ui/                       # Komponen dasar (Button, Input, Modal, SlideOver, Toast, dll.)
  Components/domain/                   # AccountChip, StatusChip, TableView, BoardView, CalendarView, dll.
  hooks/                               # Custom hooks (usePlannerQuery, useFocusTrap)
  Layouts/AppLayout.tsx                # Sidebar, drawer responsif, header, dan tab tampilan
  Pages/                               # Halaman Inertia (Auth/Login, Planner/Index, Pillars/Index, Settings/Index)
```

> **Catatan aturan perpindahan status:** seluruh syarat perpindahan status (`Review` membutuhkan checklist lengkap bila ada item, `Terjadwal` membutuhkan tanggal tayang dan caption, `Terbit` membutuhkan tanggal tayang, serta perpindahan mundur selalu diizinkan) berada di satu tempat pada [MoveContentToStatus.php](app/Actions/Contents/MoveContentToStatus.php).

---

## Deploy ke Hosting

Langkah ringkas untuk memindahkan aplikasi ke server produksi *(sesuaikan detail path, web root, dan lokasi penyimpanan cadangan dengan penyedia hosting atau VPS yang dipilih)*:

1. **Siapkan environment produksi (`.env`):**
   - Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://domain-anda.com`.
   - Atur `DB_*` sesuai database MariaDB/MySQL di server.
   - **Penting:** ganti `ADMIN_EMAIL` dan `ADMIN_PASSWORD` sebelum menjalankan seeder awal (atau ubah password admin di database setelah deploy).
2. **Install & build aset:**
   ```bash
   composer install --no-dev --optimize-autoloader
   npm ci
   npm run build
   ```
3. **Migrasi & cache konfigurasi:**
   ```bash
   php artisan migrate --force
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```
4. **Izin folder & web root:**
   - Pastikan web server memiliki izin tulis pada `storage/` dan `bootstrap/cache/`.
   - Arahkan document root web server ke folder `public/`. *(Bergantung pada tipe hosting: di shared hosting tanpa akses root, sesuaikan symlink atau `.htaccess` sesuai panel hosting).*
5. **Aktifkan scheduler cadangan:**
   - Tambahkan cron `php artisan schedule:run` setiap menit di panel hosting/server. *(Lokasi folder cadangan `storage/app/backups` perlu ikut dicadangkan secara berkala bila hosting bersifat ephemeral).*
