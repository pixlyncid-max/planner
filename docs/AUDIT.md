# Audit Proyek — Content Planner

Tanggal audit: 11 Desember 2026  
Acuan: `prd.md` (Draf 3), `database.md`, `design.md`, dan `CLAUDE.md`.

---

## 1. Peta Proyek

### 1.1 Versi Stack
| Komponen | Versi di Proyek | Sumber |
|---|---|---|
| PHP | `^8.2` | `composer.json` |
| Laravel Framework | `^12.0` | `composer.json` |
| Inertia (Laravel / React) | `^3.8` / `^3.11.0` | `composer.json`, `package.json` |
| React & React DOM | `^19.3.1` | `package.json` |
| TypeScript | `^7.0.2` (`strict: true`) | `package.json`, `tsconfig.json` |
| Tailwind CSS | `^4.3.5` (`@tailwindcss/vite`) | `package.json`, `resources/css/app.css` |
| Ikon & Grafik | `lucide-react ^1.89.0`, `recharts ^3.11.3` | `package.json` |
| Drag & Drop | `@dnd-kit/core ^6.3.1`, `@dnd-kit/sortable ^10.0.0` | `package.json` |
| Font | `@fontsource/space-grotesk ^5.3.1` | `package.json` |

### 1.2 Struktur Folder Utama
- **Backend (`app/`)**:
  - `app/Features/`: sudah mulai disusun per fitur (`Accounts`, `Calendar`, `Contents`, `Dashboard`, `Notifications`, `Pillars`, `Reports`, `Settings`, `Tasks`, `Team`, dan `Admin/{ActivityLog, Announcements, BusinessSummary, Coupons, Customers, Impersonation, Payments, Plans, SystemSettings}`).
  - `app/Http/Controllers/`: masih ada controller lama (`AccountController`, `ChecklistItemController`, `ChecklistTemplateController`, `ContentController`, `DataController`, `PillarController`, `SettingsController`, `ThemePreferenceController`, `Admin/UserController`, `Auth/AuthenticatedSessionController`).
  - `app/Enums/`: 15 backed enum (`BillingCycle`, `ContentFormat`, `ContentStatus`, `ContentType`, `CouponType`, `PaymentMethod`, `PaymentStatus`, `PlanCode`, `Platform`, `Role`, `SubscriptionPlan`, `TaskStatus`, `ThemePreference`, `UserRole`, `WorkspaceStatus`). Beberapa merupakan duplikat lama (`ContentFormat` vs `ContentType`, `UserRole` vs `Role`, `SubscriptionPlan` vs `PlanCode`).
  - `app/Models/`: 20 model + trait `BelongsToWorkspace`.
  - `app/Policies/`: `AccountPolicy`, `ContentPolicy`, `PillarPolicy`, `ReportPolicy`, `TaskPolicy`, `WorkspacePolicy`.
  - `app/Support/`: `ActivityLogger`, `Palette`, `PlanLimits`, `SubscriptionState`, `TenantContext`.
  - `app/Services/`: `DataExporter`, `DataImporter`, `LegacyWorkspaceMigrator`, `WeeklyTargetProgress`, `WorkspaceExporter`.
- **Frontend (`resources/js/`)**:
  - `Components/ui/`: 16 komponen dasar (`Banner`, `Button`, `Chip`, `Dropdown`, `EmptyState`, `IconButton`, `Input`, `Modal`, `ProgressBar`, `Segmented`, `Select`, `SlideOver`, `Tabs`, `Textarea`, `Toast`, `Tooltip`).
  - `Components/domain/`: 16 komponen domain (`AccountChip`, `AccountFilter`, `AccountModal`, `AdminUserModal`, `BoardView`, `CalendarView`, `ChecklistList`, `ContentCard`, `ContentSlideOver`, `FormatLabel`, `MetricChart`, `PillarChip`, `StatusChip`, `TableView`, `ThemeSwitch`).
  - `features/`: `accounts`, `admin`, `calendar`, `contents`, `dashboard`, `pillars`, `reports`, `settings`, `tasks`, `team`.
  - `Layouts/`: `AdminLayout.tsx`, `AppLayout.tsx`, `CustomerAppLayout.tsx`.
  - `Pages/`: halaman Inertia untuk `Admin/*`, `Auth/*`, `Calendar`, `Dashboard`, `Dev/StyleGuide`, `Notifications`, `Pillars`, `Planner`, `Reports`, `Settings`, `Tasks`, `Team`.
  - `styles/tokens.css` & `utils/{date,url}.ts` (masih ada folder `utils/`).

### 1.3 Tabel & Migration (Status: Semua 20 Migration Sudah Dijalankan)
- Batch 1: `users`, `cache`, `jobs`, `accounts`, `pillars`, `contents`, `checklist_items`, `checklist_templates`, migrasi awal `role`/`subscription` dan `user_id`, lalu migrasi Draf 2 (`plans`, `plan_prices`, `workspaces`, `payments`, `subscription_periods`, `coupons`, `coupon_redemptions`, `tasks`, `reports`, `announcements`, `announcement_reads`, `impersonation_logs`, `activity_logs`, `app_settings`, serta FK gabungan pada `contents` dan `reports`).
- Batch 2 & 3: `CHECK (end_date >= start_date)` pada `tasks`, serta tabel `notifications`.

### 1.4 Rute (`routes/web.php`)
- `GET /` redirect ke `/konten`.
- **Guest**: `GET /login`, `POST /login`. **Tidak ada rute `/daftar` (register) maupun lupa kata sandi.**
- **Auth umum**: `POST /logout`, `POST /impersonate/stop`, `PATCH /tema`, `GET/POST /ganti-sandi`.
- **Admin (`/admin/*`)**: dijaga middleware `EnsureAdmin` (`users`, `payments`, `plans`, `coupons`, `summary`, `announcements`, `activity-logs`, `settings`). **Belum ada rute `tokens`.**
- **Pelanggan**: dijaga `EnsurePlannerUser` + `EnsurePasswordChanged`. Rute tulis berada di dalam `EnsureActiveSubscription`.
- **Lokal**: `GET /dev/style` menampilkan `Dev/StyleGuide`.

### 1.5 Halaman Login vs `design.md` Bagian 7
*(Catatan: folder `docs/mockups/` belum tersedia di repositori, sehingga perbandingan dilakukan terhadap spesifikasi `design.md` bagian 7.)*
- `resources/js/Pages/Auth/Login.tsx` saat ini:
  - Kartu datar solid (`bg-[var(--surface)]`), lebar `360px`, tanpa latar grid/glow, tanpa gaya glassmorphism, tanpa logo pixel, tanpa maskot `mascot-wave`.
  - Input hanya `Email` (`type="email"`), belum menerima `Email atau Username`.
  - Belum ada kotak centang `Ingat saya` di UI (meski form state memiliki `remember`), belum ada tombol `Lihat` kata sandi, belum ada tautan `Lupa kata sandi?`, dan belum ada tautan `Belum punya akun? Buat akun` (masih tertulis *"Belum punya akun? Hubungi admin."*).
  - Tidak ada login Google/Apple (sudah sesuai aturan).

### 1.6 Panel Admin "Kelola Pengguna"
- Controller: `app/Http/Controllers/Admin/UserController.php`; UI: `resources/js/Pages/Admin/Users/Index.tsx`.
- Fitur yang sudah ada: pencarian nama/email, ringkasan Total / Aktif / Kedaluwarsa, tambah pelanggan manual (`StoreUserRequest` + `CreateCustomer`), ubah pelanggan, reset sandi, impersonate, nonaktifkan/aktifkan (`toggle-active`), hapus lunak (`SoftDeleteCustomer`), serta tombol `+1 Bulan` dan `+1 Tahun` yang membuka `RecordPaymentModal`.
- Masih ada endpoint legacy `POST /admin/users/{user}/renew` di `UserController::renew` yang memperpanjang tanpa mencatat pembayaran.

### 1.7 Cara Tema (CSS) Bekerja
- `resources/views/app.blade.php` menyetel `data-theme-pref` dari `auth()->user()->theme_preference` dan menjalankan skrip inline di `<head>` untuk menentukan `data-theme="dark|light"` sebelum render pertama.
- `resources/js/styles/tokens.css` mendefinisikan token CSS untuk `:root[data-theme='dark']` dan `:root[data-theme='light']`, lalu dipetakan ke `@theme` di `resources/css/app.css`.
- `resources/js/hooks/useTheme.ts` menyinkronkan preferensi ke `localStorage` dan `PATCH /tema`.
- **Catatan**: token saat ini masih memakai tema **Draf 1/2** (latar abu-abu gelap `#1f1f1e` dan aksen biru `#6f9bff`), **belum** memakai palet **Draf 3** (latar hijau tua `#07140f`, aksen mint `#3ee58f`, token kaca `--glass`/`--glass-strong`, grid latar, maupun atribut `data-effects="full|lite"`).

### 1.8 Rute Register & Pengaturan Email (SMTP)
- **Rute daftar (register)**: **Tidak ada** rute aktif maupun halaman pendaftaran.
- **Pengaturan email (SMTP)**: di `.env` dan `.env.example`, `MAIL_MAILER=log`, `MAIL_HOST=127.0.0.1`, `MAIL_PORT=2525`, `MAIL_USERNAME=null`, `MAIL_PASSWORD=null`. SMTP belum dikonfigurasi untuk pengiriman email nyata.

---

## 2. Tabel Selisih terhadap `database.md` & `prd.md` Bagian 11

| Area | Status | Detail & Selisih |
|---|---|---|
| `plans`, `plan_prices`, `workspaces`, `subscription_periods`, `coupons`, `coupon_redemptions`, `announcements`, `announcement_reads`, `impersonation_logs`, `activity_logs`, `app_settings`, `notifications` | **Sudah sesuai** | Struktur tabel dan relasi dasar sudah mengikuti `database.md`. |
| `accounts`, `pillars`, `tasks`, `reports` | **Sudah sesuai** | Sudah memiliki `workspace_id`, indeks gabungan, dan `CHECK (end_date >= start_date)` pada `tasks`. |
| `users` | **Perlu diubah** | Belum memiliki kolom `username` (`VARCHAR(30) UQ`) dan `effects_preference` (`VARCHAR(8)` default `full`). Login saat ini hanya menerima `email`. |
| `payments` | **Perlu diubah** | `workspace_id` masih `NOT NULL` dan belum ada kolom `registration_token_id` (dibutuhkan untuk pembayaran token sebelum ditebus). |
| `contents` | **Perlu diubah** | Masih menyimpan kolom legacy `format` dan `publish_at` berdampingan dengan `content_type` dan `publish_date`. `ContentController` masih meng-query `publish_at` di tampilan kalender. |
| `checklist_templates` & `checklist_template_items` | **Perlu diubah / dibuat** | Tabel `checklist_templates` saat ini masih skema lama (`format`, `label`, `user_id`, tanpa `workspace_id`, `name`, `content_type`, `archived_at`). Tabel `checklist_template_items` (dengan `start_offset_days`, `end_offset_days`) **belum ada**. |
| `registration_tokens` | **Perlu dibuat** | Tabel, model, Action penebusan (`FOR UPDATE`), rate limit, serta panel Admin **Token** belum ada. |
| Fitur Auth Draf 3 | **Perlu dibuat** | Halaman Daftar dengan kode redeem (`CP-XXXX-XXXX-XXXX`), Lupa kata sandi (dengan fallback "Hubungi admin" bila SMTP belum diatur), login via email/username, dan UI Login baru. |
| Sistem Desain Draf 3 & Pixel Art | **Perlu diubah / dibuat** | Token CSS hijau mint + glassmorphism, `effects.css` (mode Hemat), komponen `PixelIcon` & `Mascot`, aset `public/pixel/`, tata letak Android (`< 768px`, bilah bawah 5 menu, FAB `+`), serta PWA (`manifest.json`, service worker, halaman offline). |
| Struktur Kode & Pembersihan | **Perlu diubah** | Masih ada controller legacy di `app/Http/Controllers/` (`ChecklistTemplateController`, `ChecklistItemController`, `PillarController`, `DataController`), folder `resources/js/utils/`, enum duplikat (`ContentFormat`, `UserRole`, `SubscriptionPlan`), serta `docs/PETA-PROYEK.md` yang perlu diselaraskan. |
| **Area Berisiko** | **Berisiko** | 1) Mengisi `users.username` untuk pengguna lama yang sudah ada (risiko bentrok atau karakter tidak valid).<br>2) Mengubah `checklist_templates` lama ke skema baru (`workspace_id` + `checklist_template_items`) tanpa merusak data lama.<br>3) Sinkronisasi `contents.publish_at` -> `publish_date` dan `format` -> `content_type` sebelum kolom lama dihapus.<br>4) Mengubah `payments.workspace_id` menjadi nullable dengan FK `RESTRICT` di MySQL/MariaDB. |

---

## 3. Pemeriksaan Keamanan Dasar

| Aspek | Hasil Pemeriksaan | Status |
|---|---|---|
| Middleware Admin | Semua rute `/admin/*` berada dalam grup `auth` + `EnsureAdmin` (`$user->isAdmin()`). | **Aman** |
| Isolasi Tenant (`workspace_id`) | `BelongsToWorkspace` menerapkan global scope `workspace` dan mengisi `workspace_id` otomatis saat `creating`. `contents` dan `reports` juga dilindungi composite FK `(workspace_id, account_id)`. | **Aman** (untuk model ber-trait) |
| Rute Pelanggan Tanpa Batasan Pemilik / Workspace | `ChecklistTemplateController` dan `ChecklistItemController` (legacy) masih memakai `user_id` (`abort_if($model->user_id !== $user->id, 403)`), bukan `workspace_id` atau Policy. Pada workspace Pro dengan anggota tim, isolasi antar peran tidak konsisten. | **Perlu diperbaiki** |
| Validasi Input | Mayoritas endpoint memakai Form Request. Pengecualian: `Admin\UserController::renew` membaca `$request->input('plan')` langsung tanpa Form Request; `DataController::import` masih aktif meski impor ditunda di `prd.md`. | **Perlu dirapikan** |
| Rate Limit Login | `LoginRequest` membatasi 5 percobaan per `email|ip` dan mencatat `auth.login_failed` ke `activity_logs`. | **Aman** (perlu disesuaikan saat mendukung `username`) |
| Impersonate | `HandleImpersonation` membatasi sesi 30 menit, memblokir aksi sensitif (profil, sandi, tim, ekspor, admin), dan memblokir method tulis pada mode `read_only`. | **Aman** |

---

## 4. Rencana Migrasi Data Lama (Menuju Draf 3)

Migrasi dari struktur single-user ke `workspaces` (`LegacyWorkspaceMigrator`) sudah berjalan pada batch 1. Migrasi lanjutan yang diperlukan untuk **Draf 3** harus dilakukan lewat **migration baru** (tanpa mengubah migration yang sudah dijalankan):

1. **Migration A — `users` (`username` & `effects_preference`)**:
   - Tambah kolom `username` (nullable sementara) dan `effects_preference` (`VARCHAR(8)` default `'full'`).
   - Backfill `username` untuk semua user yang ada: ambil bagian lokal sebelum `@` dari `email`, ubah ke huruf kecil, buang karakter selain `[a-z0-9._]`, potong/pad ke 3–30 karakter, dan tambahkan akhiran angka (`_1`, `_2`, dst.) bila terjadi duplikat.
   - Setelah terisi semua, ubah `username` menjadi `NOT NULL` dan tambahkan `UNIQUE` index.
2. **Migration B — `registration_tokens` & `payments`**:
   - Buat tabel `registration_tokens` sesuai `database.md` 6.18.
   - Tambah `registration_token_id` (nullable FK, `nullOnDelete`) pada `payments`, dan ubah `payments.workspace_id` menjadi nullable agar pembayaran token pra-tebus dapat dicatat.
3. **Migration C — `contents` (`publish_date` & `content_type`)**:
   - Backfill baris `contents` yang masih memiliki `publish_at` tetapi `publish_date` kosong, serta `format` ke `content_type`.
4. **Migration D — `checklist_templates` & `checklist_template_items`**:
   - Buat tabel `checklist_template_items` sesuai `database.md` 6.20.
   - Tambahkan kolom `workspace_id`, `name`, `description`, `content_type`, `archived_at`, dan `timestamps` pada `checklist_templates` (atau migrasi data lama ke tabel baru dalam transaksi, lalu jalankan seeder/action template bawaan untuk setiap workspace yang belum memilikinya).

### Cara Menguji di Salinan Database
1. Buat cadangan database saat ini:
   `mysqldump --single-transaction -u root content_planner > backup_pre_draf3.sql`
2. Buat database salinan (mis. `content_planner_copy`) dan impor `backup_pre_draf3.sql`.
3. Arahkan koneksi uji ke `content_planner_copy`, lalu jalankan `php artisan migrate`.
4. Verifikasi integritas:
   - Bandingkan jumlah baris sebelum dan sesudah pada `users`, `workspaces`, `accounts`, `pillars`, `contents`, `payments`.
   - Pastikan tidak ada `users.username` yang `NULL`, kosong, atau duplikat.
   - Pastikan tidak ada `contents` yang kehilangan tanggal tayang (`publish_date`) atau tipe konten (`content_type`).
   - Jalankan suite pengujian (`php artisan test`) termasuk uji isolasi tenant.

### Cara Membatalkan (Rollback)
- **Metode utama (direkomendasikan)**: hentikan aplikasi sementara (`php artisan down`), lalu restore database dari `backup_pre_draf3.sql` sebelum migrasi dijalankan. Ini menjamin tidak ada sisa perubahan data backfill (`username`, `checklist_templates`).
- **Rollback skema bertahap**: setiap migration baru wajib mengimplementasikan method `down()` yang lengkap untuk menghapus kolom/tabel/indeks yang ditambahkan sehingga `php artisan migrate:rollback --step=N` dapat dijalankan bila terjadi kegagalan sebelum backfill permanen.
