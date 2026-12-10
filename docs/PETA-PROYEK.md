# Peta Proyek — Content Planner

Panduan singkat lokasi file berdasarkan fitur (dalam bahasa sehari-hari):

- Kalau mau ubah aturan isolasi data per workspace, buka `app/Models/Concerns/BelongsToWorkspace.php` dan `app/Http/Middleware/SetActiveWorkspace.php`.
- Kalau mau ubah batas paket (jumlah akun, dll.) atau pesan batas paket, buka `app/Support/PlanLimits.php`.
- Kalau mau ubah tampilan tema (warna gelap/terang, font, radius), buka `resources/js/styles/tokens.css` dan `resources/js/hooks/useTheme.ts`.
- Kalau mau ubah kerangka menu samping dan header pelanggan, buka `resources/js/Layouts/CustomerAppLayout.tsx`.
- Kalau mau ubah filter akun di header, buka `resources/js/Components/domain/AccountFilter.tsx` dan `app/Http/Middleware/HandleInertiaRequests.php`.
- Kalau mau ubah pengelolaan akun media sosial (tambah, ubah, arsipkan), buka `app/Features/Accounts/` dan `resources/js/features/accounts/components/AccountsTab.tsx`.
- Kalau mau ubah pengelolaan pilar konten (tambah, ubah, arsipkan), buka `app/Features/Pillars/` dan `resources/js/features/pillars/components/PillarsTab.tsx`.
- Kalau mau ubah halaman Pengaturan, profil, ganti sandi, dan halaman wajib ganti sandi, buka `app/Features/Settings/`, `resources/js/Pages/Settings/Index.tsx`, dan `resources/js/Pages/Auth/ForcePasswordChange.tsx`.
- Kalau mau ubah Content Planner (tabel, papan, form konten, aturan pindah status, urungkan hapus), buka `app/Features/Contents/`, `resources/js/features/contents/`, dan `resources/js/Pages/Planner/Index.tsx`.
- Kalau mau ubah Calendar (grid bulanan, ringkasan bulan, belum dijadwalkan, pindah tanggal), buka `app/Features/Calendar/`, `resources/js/features/calendar/`, dan `resources/js/Pages/Calendar/Index.tsx`.
- Kalau mau ubah Report (rumus engagement rate, grafik performa, daftar report), buka `app/Features/Reports/`, `resources/js/features/reports/`, dan `resources/js/Pages/Reports/Index.tsx`.
- Kalau mau ubah Dashboard (ringkasan status, progres target, grafik performa, 5 terbaik/terburuk), buka `app/Features/Dashboard/`, `resources/js/features/dashboard/`, dan `resources/js/Pages/Dashboard/Index.tsx`.
- Kalau mau ubah Checklist To Do (daftar tugas, penanda terlambat, penugasan tim), buka `app/Features/Tasks/`, `resources/js/features/tasks/`, dan `resources/js/Pages/Tasks/Index.tsx`.
- Kalau mau ubah status masa aktif langganan (aktif, akan habis, masa tenggang, habis, nonaktif) dan pembatasan akses, buka `app/Support/SubscriptionState.php` dan `app/Http/Middleware/EnsureActiveSubscription.php`.
- Kalau mau ubah pemberitahuan masa aktif dan daftar pemberitahuan, buka `app/Console/Commands/SendSubscriptionNotifications.php`, `app/Features/Notifications/`, dan `resources/js/Pages/Notifications/Index.tsx`.
- Kalau mau ubah manajemen tim anggota (kuota, tambah anggota, reset sandi, log aktivitas), buka `app/Features/Team/`, `resources/js/features/team/`, dan `resources/js/Pages/Team/Index.tsx`.
- Kalau mau ubah navigasi tab admin, kelola pelanggan, catat/batalkan pembayaran, bukti bayar privat, dan atur paket/harga, buka `resources/js/Layouts/AdminLayout.tsx`, `app/Features/Admin/`, `app/Http/Controllers/Admin/UserController.php`, dan `resources/js/Pages/Admin/`.
- Kalau mau ubah jadwal pembersihan permanen pelanggan terhapus lunak, buka `app/Console/Commands/PurgeDeletedWorkspaces.php`.
- Kalau mau ubah kupon diskon/hari gratis dan penerapannya di pembayaran, buka `app/Features/Admin/Coupons/` dan `resources/js/Pages/Admin/Coupons/Index.tsx`.
- Kalau mau ubah ringkasan bisnis admin (MRR, churn, pendapatan 12 bulan), buka `app/Features/Admin/BusinessSummary/` dan `resources/js/Pages/Admin/Summary/Index.tsx`.
- Kalau mau ubah pengumuman admin dan banner pengumuman penting pelanggan, buka `app/Features/Admin/Announcements/`, `app/Features/Notifications/Queries/ActiveAnnouncementsForUser.php`, dan `resources/js/Pages/Admin/Announcements/Index.tsx`.
- Kalau mau ubah pengaturan sistem terpusat dan cache-nya, buka `app/Features/Admin/SystemSettings/`, `app/Models/AppSetting.php`, dan `resources/js/Pages/Admin/Settings/Index.tsx`.
- Kalau mau ubah fitur masuk sebagai pengguna (impersonate) dan pembatasan aksinya, buka `app/Features/Admin/Impersonation/`, `app/Http/Middleware/HandleImpersonation.php`, dan `resources/js/features/admin/components/ImpersonateModal.tsx`.
- Kalau mau ubah pencatatan log aktivitas dan halaman daftar/detail log admin, buka `app/Support/ActivityLogger.php`, `app/Features/Admin/ActivityLog/`, dan `resources/js/Pages/Admin/ActivityLogs/`.
- Kalau mau ubah ekspor data pelanggan (JSON dan CSV) atau tab Data di Pengaturan, buka `app/Services/WorkspaceExporter.php`, `app/Http/Controllers/DataController.php`, dan `resources/js/Pages/Settings/Index.tsx`.
- Kalau mau ubah cadangan database server dan pembersihan data terjadwal, buka `app/Console/Commands/BackupDatabase.php`, `app/Console/Commands/PurgeTrashedContents.php`, `config/backup.php`, dan `docs/PANDUAN-ADMIN.md`.
