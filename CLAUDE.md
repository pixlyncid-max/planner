# CLAUDE.md — Aturan Kerja Content Planner

Dokumen ini wajib dibaca di awal setiap sesi sebelum merencanakan atau menulis kode.

## Sumber Kebenaran
- **`prd.md`**: sumber kebenaran fitur, alur pengguna, dan aturan bisnis.
- **`database.md`**: sumber kebenaran struktur tabel, relasi, indeks, dan konvensi basis data.
- **`design.md`**: sumber kebenaran gaya visual, token CSS, komponen UI, dan perilaku antarmuka (web & Android PWA).

---

## Ringkasan Proyek & Stack
- **Produk**: Content Planner — produk langganan untuk merencanakan, menjadwalkan, dan mengevaluasi konten media sosial.
- **Platform**: Web responsif dan Android (PWA, satu codebase).
- **Model Langganan**: Paket `starter` dan `pro`, siklus `monthly` (bulanan) dan `yearly` (tahunan). Tanpa payment gateway; admin mencatat pembayaran dan memperpanjang masa aktif secara manual.
- **Pendaftaran**: Pelanggan baru mendaftar mandiri **hanya** menggunakan kode redeem (token) sekali pakai dari admin. Tidak ada login Google, Apple, atau sosial lainnya.
- **Stack**: Laravel (versi stabil terbaru), Inertia, React dengan TypeScript strict, Tailwind CSS, MySQL/MariaDB (XAMPP).
- **Bagian yang sudah ada & JANGAN dibuat ulang**: login dan panel admin "Kelola pengguna" (diselaraskan bertahap sesuai `prd.md` bagian 11). Halaman login lama diganti sesuai `prd.md` bagian 4.0.

---

## Aturan Produk & Bisnis
1. **Isolasi Data (Tenant)**:
   - Semua data pelanggan terikat ke `workspace_id`.
   - Query Eloquent otomatis dibatasi ke workspace aktif lewat global scope dan dijaga oleh Policy.
   - Controller **tidak pernah** menerima `workspace_id` dari input pengguna.
   - Kebocoran data antar pelanggan adalah cacat paling serius.
2. **Peran & Batas Paket**:
   - Peran: `admin`, `owner`, `member`. Paket: `starter`, `pro`.
   - Batas paket (jumlah akun, konten aktif, kuota anggota Pro) dan mode baca saja (setelah masa tenggang berakhir) ditegakkan di **SERVER**, bukan sekadar disembunyikan di UI. Saat baca saja, hanya ekspor data dan ganti tema/efek yang tetap diizinkan.
3. **Kode Redeem (Token Pendaftaran)**:
   - Sekali pakai (`available` -> `redeemed`), ditebus dalam satu transaksi database dengan penguncian baris (`SELECT ... FOR UPDATE`).
   - Respons penolakan selalu seragam (tidak membedakan salah, terpakai, kedaluwarsa, atau dicabut).
   - Percobaan penebusan dibatasi (rate limit) dan percobaan gagal dicatat di log aktivitas.
   - Satu pengguna satu kode (email dan username unik).
4. **Uang & Tanggal**:
   - Uang disimpan sebagai rupiah bulat (`BIGINT UNSIGNED`, tanpa desimal/float).
   - Tanggal tayang (`publish_date`, `posted_date`) dan masa aktif (`starts_on`, `ends_on`, `expires_on`) bertipe `DATE`.
   - Enum disimpan sebagai `VARCHAR` dan divalidasi oleh PHP backed enum.

---

## Aturan Tampilan (UI/UX)
1. **Sistem Desain (`design.md`)**:
   - Gaya: minimalis × glassmorphism × pixel art (aksen hijau mint).
   - Mendukung tema gelap (`dark`), terang (`light`), dan `system`, serta mode efek visual Penuh (`full`) dan Hemat (`lite`) melalui token CSS (`resources/js/styles/tokens.css`).
   - **Dilarang menulis nilai hex langsung di komponen.**
2. **Aturan Kaca (Blur)**:
   - `backdrop-filter` / kaca hanya dipakai di permukaan tingkat atas (sidebar, kartu utama, modal, slide-over, bilah bawah Android).
   - Tidak ada kaca di dalam kaca (maksimal 2 lapis bertumpuk), dan **tidak** pada baris tabel, chip, atau input.
   - Mode Hemat menonaktifkan blur, cahaya, dan animasi maskot.
3. **Pixel Art**:
   - Hanya dipanggil melalui komponen `PixelIcon` dan `Mascot` (`resources/js/components/pixel/`) yang membaca aset dari `public/pixel/`.
   - **Dilarang menggambar pixel art sendiri di kode.** Bila aset belum tersedia, gunakan placeholder melalui komponen yang sama.
   - Pixel art bukan untuk teks, navigasi, atau tombol (gunakan `lucide-react` untuk ikon UI).
4. **Responsif & Layar Kecil (Android)**:
   - Setiap fitur wajib langsung mendukung web desktop dan layar kecil (`< 768px`, tata letak Android: bilah atas, bilah bawah 5 menu, tombol `+` mengambang, kartu menggantikan tabel) sejak dibuat, bukan ditambal belakangan.
   - Hormati `prefers-reduced-motion`, `prefers-reduced-transparency`, dan kontras minimal WCAG AA (4.5:1).

---

## Aturan Kode & Arsitektur
1. **Struktur Per Fitur (`prd.md` bagian 10)**:
   - Backend: `app/Features/<Fitur>/` (Controller, Requests, Actions, Queries, Resources).
   - Frontend: `resources/js/features/<fitur>/` (pages, components, hooks, types).
   - Komponen dasar bersama di `resources/js/components/ui/` dan komponen domain bersama di `resources/js/components/domain/`.
   - Hindari folder `utils` atau `helpers` yang campur aduk.
2. **Konvensi Bahasa**:
   - Nama kode, tabel, kolom, dan komentar: **bahasa Inggris**.
   - Teks antarmuka (label, tombol, toast, pesan galat, keadaan kosong): **bahasa Indonesia** (sentence case, jelas bagi orang awam, galat menyebut cara memperbaiki).
3. **Standar Backend**:
   - Gunakan PHP backed enum (`app/Enums/`), Form Request, Action class untuk logika bisnis, API Resource, dan controller yang tipis.
   - Tidak ada logika bisnis di controller maupun di komponen React.
4. **Standar Frontend**:
   - Komponen kecil dengan satu tanggung jawab, props bertipe eksplisit, **tanpa `any`**.
   - Logika pengambilan dan pengelolaan data diletakkan di custom hook.
5. **Kebersihan Kode**:
   - Tidak ada kode mati, `console.log` tertinggal, atau komentar yang sekadar mengulang isi kode. Komentar hanya menjelaskan **"mengapa"**.
6. **Perubahan Skema Database**:
   - Perubahan skema hanya boleh lewat migration baru. **Jangan pernah mengubah migration yang sudah dijalankan.**
7. **Pengujian (Testing)**:
   - Setiap aturan bisnis penting wajib memiliki feature test.
   - Pengujian isolasi data antar workspace dan pengujian penebusan token (sekali pakai, konkurensi/penguncian baris, pesan seragam) **wajib ada**.
8. **Peta Proyek**:
   - Setiap fitur baru wajib ditambahkan ke `docs/PETA-PROYEK.md` (satu baris: `"kalau mau ubah X, buka file Y"`) dalam bahasa awam.

---

## Cara Kerja
1. Kerjakan hanya sesuai cakupan prompt yang diberikan.
2. **Sebelum menulis kode**: jelaskan rencana singkat (daftar file yang akan dibuat atau diubah).
3. **Setelah selesai**: rangkum hasil pekerjaan dan cara memeriksanya (perintah uji/verifikasi yang dijalankan).
4. Bila ada keputusan teknis atau perilaku yang tidak tercakup di `prd.md`, `database.md`, atau `design.md`, pilih opsi paling sederhana dan catat di bagian **Keputusan** di bawah ini.
5. Jangan menghapus atau mengubah data yang sudah ada tanpa migrasi yang telah diuji di salinan database.

---

## Keputusan
- [2026-12-11] **Halaman offline PWA via Blade (`/offline`)**: `resources/views/offline.blade.php` dibuat sebagai halaman mandiri ringan dengan token tema gelap/terang, bukan komponen Inertia, agar tetap tampil saat koneksi terputus tanpa bergantung pada seluruh chunk JS aplikasi.
- [2026-12-11] **Lazy-loading grafik (`LazyMetricChart`)**: Recharts dimuat secara malas (*code-splitting*) hanya ketika halaman Dashboard atau Report merender grafik berdata sehingga bundel awal di HP kelas menengah tetap ringan.
- [2026-12-11] **Kupon pada token prabayar**: Validasi kupon dilakukan saat admin membuat token prabayar (`workspace = null` melewati cek `one_per_workspace`), sedangkan pencatatan `CouponRedemption` dan penambahan `free_days` pada `expires_on` dieksekusi saat token ditebus di `RedeemRegistrationToken`.
- [2026-12-11] **Fitur yang sengaja ditunda / dikecualikan**: Login Google/Apple, payment gateway otomatis, dan penagihan mandiri tidak dibangun sesuai ruang lingkup produk; fitur impor JSON (`DataImporter`) yang sudah ada dari fondasi awal tetap dipertahankan sebagai fitur pelengkap tab Data (Owner-only).
- [2026-12-11] **Linter frontend**: Proyek menggunakan TypeScript strict (`npx tsc --noEmit`) dan Laravel Pint (`vendor/bin/pint`); ESLint/Prettier belum dipasang di `package.json` sehingga pemeriksaan JS/TS mengandalkan `tsc` + build Vite.
