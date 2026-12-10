# Audit Proyek — Content Planner

Dokumen ini memetakan kondisi proyek saat ini, membandingkannya dengan [prd.md](../prd.md) (Draf 2), [database.md](../database.md), dan [design.md](../design.md), serta merangkum temuan keamanan dan rencana migrasi data sebelum masuk ke implementasi Fase 1.

---

## 1. Peta Proyek Saat Ini

### 1.1 Stack & Versi
- **Backend:** PHP `^8.2`, Laravel Framework `12.76.0`, `inertiajs/inertia-laravel ^3.8`.
- **Frontend:** React `^19.3.1`, `@inertiajs/react ^3.11.0`, TypeScript `^7.0.2` (`strict: true`), Tailwind CSS `^4.3.5` (`@tailwindcss/vite`), Vite `^7.0.7`.
- **Pustaka UI/Data:** `lucide-react ^1.89.0`, `date-fns ^4.4.0`, `@dnd-kit/core ^6.3.1`, `@dnd-kit/sortable ^10.0.0`, `recharts ^3.11.3` (sudah terpasang di `package.json`), `@fontsource/space-grotesk ^5.3.1`.
- **Database:** MariaDB `10.4.32` (XAMPP), charset `utf8mb4`, collation `utf8mb4_unicode_ci`.

### 1.2 Struktur Folder Saat Ini
- `app/`: `Actions/` (`Accounts/`, `Contents/`, `Users/`), `Console/Commands/` (`BackupPlannerData.php`), `Enums/`, `Http/` (`Controllers/`, `Controllers/Admin/`, `Controllers/Auth/`, `Middleware/`, `Requests/`, `Resources/`), `Models/`, `Providers/`, `Services/` (`DataExporter.php`, `DataImporter.php`, `WeeklyTargetProgress.php`), `Support/` (`Palette.php`).
- `resources/js/`: `Components/ui/`, `Components/domain/`, `Layouts/` (`AppLayout.tsx`), `Pages/` (`Auth/Login.tsx`, `Admin/Users/Index.tsx`, `Planner/Index.tsx`, `Pillars/Index.tsx`, `Settings/Index.tsx`, `Dev/StyleGuide.tsx`), `hooks/` (`useFocusTrap.ts`, `usePlannerQuery.ts`), `styles/tokens.css`, `types/`, `utils/` (`date.ts`, `url.ts`).
- **Catatan struktur:** Kode saat ini belum dikelompokkan per fitur (`app/Features/<Fitur>` dan `resources/js/features/<fitur>`) dan masih memiliki folder `resources/js/utils/`.

### 1.3 Tabel & Migration yang Ada
10 file migration di `database/migrations/`:
1. `0001_01_01_000000_create_users_table.php` (`users`, `password_reset_tokens`, `sessions`)
2. `0001_01_01_000001_create_cache_table.php` (`cache`, `cache_locks`)
3. `0001_01_01_000002_create_jobs_table.php` (`jobs`, `job_batches`, `failed_jobs`)
4. `2026_01_01_000001_create_accounts_table.php` (`accounts`)
5. `2026_01_01_000002_create_pillars_table.php` (`pillars`)
6. `2026_01_01_000003_create_contents_table.php` (`contents`)
7. `2026_01_01_000004_create_checklist_items_table.php` (`checklist_items`)
8. `2026_01_01_000005_create_checklist_templates_table.php` (`checklist_templates`)
9. `2026_12_10_000001_add_role_and_subscription_to_users_table.php` (menambah `role`, `subscription_plan`, `subscription_ends_at`, `is_active` ke `users`)
10. `2026_12_10_000002_add_user_id_to_planner_tables.php` (menambah `user_id` nullable pada `accounts`, `pillars`, `contents`, `checklist_templates`)

### 1.4 Model & Enum
- **Models (`app/Models/`):** `User`, `Account`, `Pillar`, `Content`, `ChecklistItem`, `ChecklistTemplate`.
- **Enums (`app/Enums/`):** `UserRole` (`admin`, `user`), `SubscriptionPlan` (`monthly`, `yearly`), `ContentStatus` (`idea`, `production`, `review`, `scheduled`, `published`), `ContentFormat` (`reels`, `carousel`, `feed`, `story`, `video`, `thread`), `Platform` (`instagram`, `tiktok`, `linkedin`, `facebook`, `youtube`, `x`, `threads`).

### 1.5 Rute (`routes/web.php`)
- **Publik / Tamu:** `GET /` (redirect ke `/konten`), `GET /login`, `POST /login` (`login.store`), `POST /logout` (`auth`). Tidak ada rute `/register`.
- **Admin (`auth` + `EnsureAdmin`):** `GET /admin/users`, `POST /admin/users`, `PUT /admin/users/{user}`, `POST /admin/users/{user}/renew`, `POST /admin/users/{user}/toggle-active`, `DELETE /admin/users/{user}`.
- **Pelanggan Baca/Ekspor (`auth` + `EnsurePlannerUser`):** `GET /konten`, `GET /pilar`, `GET /pengaturan`, `GET /data/export/json`, `GET /data/export/csv`.
- **Pelanggan Tulis (`auth` + `EnsurePlannerUser` + `EnsureActiveSubscription`):** CRUD `/contents*`, `/contents/{content}/move`, `/contents/{content}/reschedule`, `/contents/{content}/duplicate`, `/contents/{content}/checklist*`, `/checklist-templates*`, `/pillars`, `/accounts*`, `/data/import*`.
- **Lokal (`APP_ENV=local`):** `GET /dev/style`.

### 1.6 Login & Panel Admin "Kelola pengguna"
- **Login ([Login.tsx](../resources/js/Pages/Auth/Login.tsx)):** Kartu `360 px` di tengah, input `Email` dan `Kata sandi`, tombol `Masuk`, tanpa tautan daftar. Error tidak membedakan email atau sandi salah.
- **Admin Kelola Pengguna ([Admin/Users/Index.tsx](../resources/js/Pages/Admin/Users/Index.tsx) & [AdminUserModal.tsx](../resources/js/Components/domain/AdminUserModal.tsx)):**
  - Ringkasan 3 kartu: `Total pengguna`, `Aktif`, `Kedaluwarsa`.
  - Pencarian nama/email (`?q=`).
  - Tabel pengguna: Nama & Email, Paket (`Bulanan`/`Tahunan`), Masa aktif (chip status `Aktif`/`Kedaluwarsa`/`Nonaktif` + tanggal berakhir), Data (`N akun, N konten`), dan aksi `+1 Bulan`, `+1 Tahun`, `Ubah`, `Nonaktifkan`/`Aktifkan`, `Hapus` (konfirmasi modal, hapus permanen).

### 1.7 Komponen UI Reusable (`resources/js/Components/ui/`)
Tersedia 12 komponen dasar siap pakai: `Button`, `Chip`, `EmptyState`, `IconButton`, `Input`, `Modal`, `ProgressBar`, `Select`, `SlideOver`, `Tabs`, `Textarea`, `Toast`. Belum ada: `Dropdown`, `Segmented`, `Tooltip`, `Banner`.

### 1.8 Cara Tema CSS Bekerja Saat Ini
- [app.blade.php](../resources/views/app.blade.php) memasang `<html lang="id" class="dark">` secara statis.
- [tokens.css](../resources/js/styles/tokens.css) hanya mendefinisikan `:root { color-scheme: dark; ... }` (tema gelap saja).
- [app.css](../resources/css/app.css) memetakan CSS variables ke `@theme` Tailwind v4 dan mengatur base-layer `cursor: pointer`.
- Belum ada `data-theme="light"`, belum ada kolom `users.theme_preference`, dan belum ada skrip inline anti-kedip di `<head>`.

---

## 2. Tabel Selisih terhadap `database.md` dan `prd.md` Bagian 11

| Aspek | Sudah Sesuai | Perlu Diubah | Perlu Dibuat Baru | Berisiko / Catatan Migrasi Data |
|---|---|---|---|---|
| **Tenant & User** | `users` punya `email` unik, `password`, `is_active`, `role` (`admin`) | Pisahkan `users` (orang: `workspace_id`, `role` `owner`/`member`/`admin`, `must_change_password`, `theme_preference`, `last_login_at`, `deleted_at`) dari `workspaces` (`plan_id`, `billing_cycle`, `expires_on`, `status`, `deleted_at`). Ganti `user_id` menjadi `workspace_id` di tabel pelanggan + global scope + policy | Tabel `workspaces`, `plans`, `plan_prices`, `subscription_periods`, `payments`, `AdminLayout` | **Tinggi:** Data lama memakai `user_id` dan `users.role = 'user'`; `users.subscription_*` akan digantikan `workspaces` + `subscription_periods` |
| **Admin Kelola Pengguna** | Header, ringkasan, pencarian, modal tambah/ubah, tombol `+1 Bulan`, `+1 Tahun`, `Ubah`, `Nonaktifkan`, `Hapus` | Tambah tab navigasi admin, pisah kolom **Paket** (`Starter`/`Pro`) dan **Siklus** (`Bulanan`/`Tahunan`), `+1 Bulan`/`+1 Tahun` membuka dialog **Catat pembayaran**, `Hapus` menjadi soft-delete 30 hari | Halaman Pembayaran, Paket & Harga, Kupon, Ringkasan Bisnis, Pengumuman, Log Aktivitas, Pengaturan Sistem, Impersonate | **Sedang:** Pelanggan lama belum memiliki baris `payments`, sehingga `MRR` baru akurat mulai catatan pembayaran berikutnya |
| **Akun Media Sosial** | `accounts` punya `name`, `platform`, `color`, `weekly_target`, `sort_order`, `archived_at` | Ganti `user_id` -> `workspace_id`, tambah `monthly_target`, indeks unik `(workspace_id, name, platform)` dan `(workspace_id, id)` | Batas `max_accounts` di server saat tambah akun | **Rendah:** Jika ada akun duplikat nama+platform milik satu user lama, perlu dicek sebelum pasang constraint `UNIQUE` |
| **Pilar** | `pillars` punya `name`, `color`, `archived_at` | Ganti `user_id` -> `workspace_id`, indeks unik `(workspace_id, id)` | — | **Rendah** |
| **Konten** | `title`, `status`, `caption`, `board_position` | Ganti `user_id` -> `workspace_id`; `publish_at` (`DATETIME`) -> `publish_date` (`DATE`) + `publish_time` (`TIME`); `format` -> `content_type`; `asset_url` -> `design_url`; tambah `reference_url`, `brief_url`, `hook_text`, `body_copy`, `created_by`, `updated_by`, `deleted_at` | Batas `max_contents` di server, hapus lunak ("Urungkan"), tombol **Isi report** | **Tinggi:** Perubahan tipe `publish_at` dan rename kolom (`format`, `asset_url`) tidak boleh memutus query atau menghilangkan jam tayang eksisting. `production_notes` tidak ada di Draf 2 (perlu diputuskan: arsipkan ke `body_copy` atau pertahankan sementara) |
| **Checklist & To Do** | `checklist_items` & `checklist_templates` sudah berjalan | Sesuai `prd.md` bagian 13 butir 6, checklist per konten dihapus dan diganti Checklist To Do (`tasks`) | Tabel & fitur `tasks` (To Do), `Assign` anggota (Pro) | **Sedang:** Data `checklist_items` lama milik user eksisting harus dimigrasikan atau dipertahankan dalam cadangan sebelum tabel dihentikan |
| **Fitur Pelanggan Baru** | Login, Content Planner (Tabel & Papan), Calendar, Pengaturan | Pindah struktur folder ke `app/Features/*` dan `resources/js/features/*`, dropdown akun di header kanan atas | **Dashboard** (`D1–D6`), **Report** (`reports`), **Checklist To Do** (`tasks`), **Tim** (Pro), **Pemberitahuan** (`notifications`), `docs/PETA-PROYEK.md` | **Rendah:** Fitur baru tidak mengganggu data eksisting |
| **Tema** | CSS variables di `tokens.css`, tanpa hex di komponen, dark theme rapi | Ubah `:root` menjadi `:root[data-theme="dark"]` & `:root[data-theme="light"]`, tambah skrip `<head>` anti-kedip & `theme_preference` | `ThemeSwitch`, palet `--chart-1..6`, komponen `Banner`, `Tooltip`, `Dropdown`, `Segmented` | **Rendah** |

---

## 3. Pemeriksaan Keamanan Dasar

1. **Proteksi Rute Admin:** Semua rute di bawah `/admin/*` sudah dilindungi middleware `auth` dan `EnsureAdmin` (`403` untuk non-admin). Namun `Admin\UserController` masih belum membatasi aksi tertentu saat fitur *impersonate* ditambahkan nanti.
2. **Isolasi Data Pelanggan:**
   - **Saat ini:** Tidak ada rute pelanggan yang membuka data tanpa cek `user_id`, namun isolasi masih bergantung pada kedisiplinan pemanggilan manual `->forUser($userId)` dan `abort_if($model->user_id !== $user->id, 403)` di setiap controller.
   - **Risiko:** Jika satu query baru lupa menambahkan `forUser()`, data lintas pelanggan bisa bocor. Sesuai `database.md` bagian 2, isolasi wajib dipindahkan ke **Eloquent Global Scope (`workspace_id`)**, **Policy**, dan **Composite Foreign Key** `(workspace_id, id)`.
   - **Temuan kecil pada `DataImporter`:** Saat ini `DataImporter::import()` sudah membatasi ke `$userId`, tetapi pada Draf 2 impor ditunda (`prd.md` 13.9). Pastikan semua endpoint mutasi tetap memeriksa `workspace_id` dari sesi auth, bukan input request.
3. **Validasi Input:**
   - Hampir semua endpoint tulis sudah memakai `FormRequest`.
   - **Celah ditemukan:** `ContentController@index`, `PillarController@index`, `DataController@exportCsv`, dan `Admin\UserController@renew` masih membaca parameter langsung dari `$request->query()` / `$request->input()` tanpa `FormRequest`.
4. **Rate Limit Login:** Sudah diterapkan di [LoginRequest.php](../app/Http/Requests/Auth/LoginRequest.php) (`5` percobaan per `email|ip` dengan `RateLimiter` dan pesan galat umum).
5. **Upload Bukti Bayar (Rencana Fase 8):** Wajib disimpan di disk privat (`storage/app/private/proofs`) dan disajikan hanya melalui controller berotorisasi Admin.

---

## 4. Rencana Migrasi Data Lama ke Struktur Baru (`database.md` Bagian 10)

Prinsip: **tidak ada data yang dihapus pada migrasi awal**. Perubahan skema dilakukan lewat **migration baru** secara bertahap.

### 4.1 Langkah Migrasi
1. **Cadangan penuh sebelum mulai:**
   ```bash
   mysqldump -u root --single-transaction content_planner > backup_sebelum_migrasi.sql
   ```
2. **Buat tabel fondasi Draf 2 (Migration baru):**
   - `plans` (`starter`, `pro`) dan `plan_prices` (bulanan & tahunan) + seed nilai awal.
   - `workspaces` (tanpa FK `created_by` dulu, atau nullable).
   - `subscription_periods`, `payments`, `app_settings`.
3. **Tambah kolom baru pada `users`:**
   - Tambah `workspace_id` (nullable FK ke `workspaces`), `must_change_password` (default `false` untuk user lama), `theme_preference` (default `'dark'` untuk user lama agar tidak kaget, atau `'system'`), `last_login_at`, `last_login_ip`, `deleted_at`.
4. **Migrasi data `users` -> `workspaces` + `subscription_periods` (dalam satu transaksi):**
   - Setiap baris `users` dengan `role = 'user'`:
     - Buat 1 baris `workspaces` (`name = user.name`, `plan_id = Starter` atau `Pro` sesuai keputusan awal, `billing_cycle = user.subscription_plan ?? 'monthly'`, `expires_on = DATE(user.subscription_ends_at)`, `status = user.is_active ? 'active' : 'suspended'`).
     - Update `users.workspace_id = workspace.id` dan `users.role = 'owner'`.
     - Jika `subscription_ends_at` tidak null, buat 1 baris `subscription_periods` (`starts_on = DATE(user.created_at)`, `ends_on = DATE(user.subscription_ends_at)`, `payment_id = null`).
   - User dengan `role = 'admin'` tetap `workspace_id = null` dan `role = 'admin'`.
5. **Tambah `workspace_id` & kolom Draf 2 pada `accounts`, `pillars`, `contents`:**
   - Tambah `workspace_id` (nullable dulu), `accounts.monthly_target`, serta kolom baru `contents` (`content_type`, `publish_date`, `publish_time`, `design_url`, `reference_url`, `brief_url`, `hook_text`, `body_copy`, `created_by`, `updated_by`, `deleted_at`).
   - Backfill dalam transaksi:
     - `workspace_id` diisi dari `users.workspace_id` berdasarkan `user_id` lama.
     - `contents.content_type = contents.format`.
     - `contents.publish_date = DATE(contents.publish_at)`, `contents.publish_time = IF(TIME(contents.publish_at) = '00:00:00', NULL, TIME(contents.publish_at))`.
     - `contents.design_url = contents.asset_url`.
     - `contents.body_copy = contents.production_notes` (agar catatan produksi lama tidak hilang).
6. **Kunci integritas setelah verifikasi:**
   - Ubah `workspace_id` menjadi `NOT NULL` pada `accounts`, `pillars`, `contents`.
   - Pasang indeks gabungan dan composite foreign key `(workspace_id, id)` sesuai `database.md` bagian 2 butir 4.
   - Pertahankan kolom lama (`user_id`, `format`, `publish_at`, `asset_url`, `production_notes`, `users.subscription_*`) sampai seluruh kode aplikasi selesai dipindah ke struktur baru; bersihkan di migration terpisah setelah stabil.

### 4.2 Cara Menguji di Salinan Database
1. Buat database uji `content_planner_mig_test` dan impor `backup_sebelum_migrasi.sql`.
2. Jalankan migrasi pada database uji (`DB_DATABASE=content_planner_mig_test php artisan migrate`).
3. Jalankan skrip verifikasi jumlah baris:
   - `COUNT(users WHERE role = 'owner') == COUNT(workspaces)`
   - `COUNT(accounts)` sebelum == sesudah, dan nol baris dengan `workspace_id IS NULL`
   - `COUNT(contents)` sebelum == sesudah, dan `publish_date` cocok dengan `DATE(publish_at)`
4. Jalankan `php artisan test` (termasuk feature test isolasi data antar workspace).

### 4.3 Cara Membatalkan (Rollback)
- **Level skema (bila belum ada data baru di produksi):** `php artisan migrate:rollback --step=N` (setiap migration baru wajib memiliki method `down()` yang lengkap).
- **Level data penuh (paling aman):** pulihkan langsung dari snapshot pra-migrasi:
  ```bash
  mysql -u root content_planner < backup_sebelum_migrasi.sql
  ```
