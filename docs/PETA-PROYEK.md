# Peta Proyek — Content Planner

Panduan cepat mencari lokasi kode berdasarkan fitur (dalam bahasa sehari-hari).

## Kalau Mau Ubah Ini, Buka File Itu

| Yang ingin diubah | Buka file / folder ini |
|---|---|
| Masuk, daftar kode redeem, & lupa kata sandi | `app/Features/Auth/`, `resources/js/features/auth/`, `resources/js/Pages/Auth/` |
| Token pendaftaran di admin (buat, cabut, ekspor CSV) | `app/Features/Admin/Tokens/`, `resources/js/features/admin/tokens/`, `resources/js/Pages/Admin/Tokens/Index.tsx` |
| Batas paket (maksimal akun, konten, kuota anggota) | `app/Support/PlanLimits.php` |
| Status langganan (Aktif, Akan habis, Masa tenggang, Habis, Nonaktif) | `app/Support/SubscriptionState.php` |
| Penolakan aksi saat paket habis (mode baca saja) | `app/Http/Middleware/EnsureActiveSubscription.php` |
| Isolasi data per pelanggan (`workspace_id`) | `app/Models/Concerns/BelongsToWorkspace.php` dan `app/Http/Middleware/SetActiveWorkspace.php` |
| Aturan perpindahan status konten di Papan | `app/Features/Contents/Actions/MoveContentToStatus.php` |
| Warna tema (gelap & terang), font, jarak, radius | `resources/js/styles/tokens.css` dan `resources/js/hooks/useTheme.ts` |
| Menu samping & header pelanggan | `resources/js/Layouts/CustomerAppLayout.tsx` |
| Filter akun di header | `resources/js/Components/domain/AccountFilter.tsx` dan `app/Http/Middleware/HandleInertiaRequests.php` |
| Halaman Dashboard (status, target, grafik, 5 terbaik/terburuk) | `app/Features/Dashboard/` dan `resources/js/Pages/Dashboard/Index.tsx` |
| Halaman Content Planner (Tabel, Papan, form konten) | `app/Features/Contents/`, `resources/js/features/contents/`, dan `resources/js/Pages/Planner/Index.tsx` |
| Halaman Calendar (grid bulanan, belum dijadwalkan) | `app/Features/Calendar/`, `resources/js/features/calendar/`, dan `resources/js/Pages/Calendar/Index.tsx` |
| Rumus *engagement rate* | `app/Features/Reports/Actions/CalculateEngagementRate.php` |
| Halaman Report & grafik performa | `app/Features/Reports/`, `resources/js/features/reports/`, dan `resources/js/Pages/Reports/Index.tsx` |
| Halaman Checklist To Do & penanda terlambat | `app/Features/Tasks/`, `resources/js/features/tasks/`, dan `resources/js/Pages/Tasks/Index.tsx` |
| Pengelolaan akun media sosial, pilar konten, & template checklist | `app/Features/Accounts/`, `app/Features/Pillars/`, `app/Features/ChecklistTemplates/`, `resources/js/Pages/{Accounts,Pillars,ChecklistTemplates}/` |
| Halaman Tim (kuota & tambah/reset anggota Pro) | `app/Features/Team/`, `resources/js/features/team/`, dan `resources/js/Pages/Team/Index.tsx` |
| Teks & jadwal pemberitahuan masa aktif | `app/Console/Commands/SendSubscriptionNotifications.php` dan `app/Features/Notifications/` |
| Pengumuman admin & banner pengumuman penting | `app/Features/Admin/Announcements/`, `app/Features/Notifications/Queries/ActiveAnnouncementsForUser.php` |
| Ekspor data pelanggan (JSON & CSV) dan tab Data | `app/Services/WorkspaceExporter.php`, `app/Http/Controllers/DataController.php`, dan `resources/js/Pages/Settings/Index.tsx` |
| Navigasi tab & layout panel admin | `resources/js/Layouts/AdminLayout.tsx` |
| Kelola pelanggan admin (tambah, ubah, reset sandi, hapus lunak) | `app/Http/Controllers/Admin/UserController.php`, `app/Features/Admin/Customers/`, dan `resources/js/Pages/Admin/Users/Index.tsx` |
| Catat pembayaran, batalkan (void), & bukti bayar privat | `app/Features/Admin/Payments/`, `resources/js/features/admin/components/RecordPaymentModal.tsx`, dan `resources/js/Pages/Admin/Payments/Index.tsx` |
| Paket & harga di admin | `app/Features/Admin/Plans/` dan `resources/js/Pages/Admin/Plans/Index.tsx` |
| Kupon diskon & hari gratis | `app/Features/Admin/Coupons/` dan `resources/js/Pages/Admin/Coupons/Index.tsx` |
| Ringkasan bisnis admin (MRR, churn, pendapatan 12 bulan) | `app/Features/Admin/BusinessSummary/` dan `resources/js/Pages/Admin/Summary/Index.tsx` |
| Masuk sebagai pengguna (Impersonate) & pembatasannya | `app/Features/Admin/Impersonation/`, `app/Http/Middleware/HandleImpersonation.php`, dan `resources/js/features/admin/components/ImpersonateModal.tsx` |
| Pencatatan & halaman Log aktivitas | `app/Support/ActivityLogger.php`, `app/Features/Admin/ActivityLog/`, dan `resources/js/Pages/Admin/ActivityLogs/` |
| Hari pemberitahuan, masa tenggang, & kontak admin | `app/Features/Admin/SystemSettings/`, `app/Models/AppSetting.php`, dan `resources/js/Pages/Admin/Settings/Index.tsx` |
| Cadangan database & pembersihan otomatis terjadwal | `app/Console/Commands/BackupDatabase.php`, `PurgeDeletedWorkspaces.php`, `PurgeTrashedContents.php`, `routes/console.php` |
| Ganti ilustrasi / ikon pixel art & maskot | `public/pixel/`, `resources/js/Components/pixel/PixelIcon.tsx`, dan `resources/js/Components/pixel/Mascot.tsx` |
| Ubah format kode redeem (`CP-XXXX-XXXX-XXXX`) | `app/Features/Admin/Tokens/Actions/GenerateTokens.php` dan `app/Features/Auth/Actions/CheckRedeemCode.php` |
| Ubah template checklist bawaan workspace baru | `app/Features/Workspaces/Actions/CreateWorkspace.php` |
| Ubah tampilan Android (bilah bawah, FAB) & PWA (manifest, offline) | `resources/js/Layouts/MobileLayout.tsx`, `public/manifest.webmanifest`, `public/sw.js`, dan `resources/views/offline.blade.php` |

---

## Peta Folder per Fitur

```text
app/
  Enums/                        Status, tipe konten, platform, peran, paket, kupon, pembayaran
  Features/
    Accounts/                   Akun media sosial pelanggan
    Admin/
      ActivityLog/              Log aktivitas & detail per pelanggan
      Announcements/            Pengumuman bertarget
      BusinessSummary/          Kueri metrik MRR, churn, pendapatan 12 bulan
      Coupons/                  Kupon & Action ApplyCoupon
      Customers/                Action tambah, ubah, reset sandi, hapus lunak pelanggan
      Impersonation/            Action Start/Stop impersonate
      Payments/                 Catat pembayaran, void, perpanjang gratis
      Plans/                    Pengaturan batas & harga paket
      SystemSettings/           Pengaturan sistem & cache
    Calendar/                   Tampilan kalender & pindah tanggal
    Contents/                   Content Planner (Tabel, Papan, form, urungkan hapus)
    Dashboard/                  Kueri ringkasan dashboard pelanggan
    Notifications/              Pemberitahuan & pengumuman aktif pelanggan
    Pillars/                    Pilar konten
    Reports/                    Laporan performa & engagement rate
    Settings/                   Profil, ganti sandi, wajib ganti sandi
    Tasks/                      Checklist To Do
    Team/                       Manajemen anggota tim (Owner Pro)
  Http/Middleware/              Tenant scope, impersonate, keamanan header, masa aktif
  Support/                      PlanLimits, SubscriptionState, ActivityLogger, Palette

resources/js/
  Components/ui/                Komponen dasar (Button, Input, Modal, SlideOver, Banner, dll.)
  Components/domain/            Komponen domain bersama (AccountChip, StatusChip, AccountFilter)
  Layouts/                      CustomerAppLayout.tsx dan AdminLayout.tsx
  Pages/                        Halaman Inertia (Dashboard, Planner, Calendar, Reports, Tasks, Team, Settings, Admin/*)
  features/                     Komponen, hook, dan tipe khusus tiap fitur
  styles/tokens.css             Token warna tema gelap & terang
```
