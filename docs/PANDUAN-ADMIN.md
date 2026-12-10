# Panduan Admin — Cadangan Server & Pemeliharaan Terjadwal

Dokumen ini menjelaskan cara mengonfigurasi cadangan database otomatis, menjadwalkan perintah Laravel Scheduler di Windows (XAMPP) maupun Linux, serta memulihkan database dari file cadangan.

---

## 1. Konfigurasi `.env` untuk Cadangan Database

Tambahkan atau sesuaikan variabel berikut di file `.env`:

```env
# Windows (XAMPP)
BACKUP_MYSQLDUMP_PATH="C:\xampp\mysql\bin\mysqldump.exe"

# Linux / Server produksi (umumnya cukup "mysqldump" atau "/usr/bin/mysqldump")
# BACKUP_MYSQLDUMP_PATH=mysqldump

# Jumlah file cadangan terbaru yang disimpan sebelum file lama dihapus otomatis
BACKUP_KEEP_FILES=14
```

File cadangan disimpan di `storage/app/backups/` (di luar folder `public/` sehingga tidak dapat diakses langsung lewat web) dengan format nama `db-YYYY-MM-DD_HH-MM-SS.sql`.

Menjalankan cadangan secara manual:

```bash
php artisan backup:database
```

---

## 2. Menjalankan Scheduler Harian

Aplikasi menjalankan tugas harian berikut melalui `routes/console.php`:
- `backup:database` (cadangan database harian + rotasi)
- `planner:send-subscription-notifications` (notifikasi masa aktif)
- `workspaces:purge` (pembersihan permanen pelanggan terhapus lunak melewati batas hari)
- `contents:purge-trashed` (pembersihan permanen konten terhapus lebih dari 30 hari)

### A. Windows (Task Scheduler untuk XAMPP)

1. Buka **Task Scheduler** -> **Create Basic Task...**
2. Beri nama: `Content Planner Scheduler`
3. Trigger: **Daily** (atau **One time** lalu centang *Repeat task every: 1 minute* untuk menjalankan `schedule:run` setiap menit).
4. Action: **Start a program**
   - **Program/script:** `C:\xampp\php\php.exe`
   - **Add arguments:** `artisan schedule:run`
   - **Start in:** `C:\xampp\htdocs\planner-app`
5. Simpan task dan uji dengan **Run**.

### B. Linux (Cron)

Tambahkan satu baris berikut melalui `crontab -e`:

```cron
* * * * * cd /path/ke/planner-app && php artisan schedule:run >> /dev/null 2>&1
```

---

## 3. Simulasi & Pembersihan Data (`--dry-run`)

Sebelum menjalankan pembersihan permanen secara manual, gunakan `--dry-run` untuk melihat jumlah data yang akan terhapus tanpa mengubah database:

```bash
php artisan workspaces:purge --dry-run
php artisan contents:purge-trashed --dry-run
```

---

## 4. Memulihkan Database dari File Cadangan

1. Buat database kosong baru (misalnya `content_planner_restore`) melalui phpMyAdmin atau CLI MySQL:

```sql
CREATE DATABASE content_planner_restore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Impor file cadangan `.sql` dari `storage/app/backups/`:

```bash
# Windows (XAMPP)
C:\xampp\mysql\bin\mysql.exe -u root content_planner_restore < storage\app\backups\db-2026-12-10_00-00-00.sql

# Linux
mysql -u root -p content_planner_restore < storage/app/backups/db-2026-12-10_00-00-00.sql
```

3. Verifikasi tabel dan jumlah baris di database hasil pemulihan sebelum mengarahkan `.env` ke database tersebut.
