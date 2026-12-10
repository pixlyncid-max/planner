# CLAUDE.md

Panduan kerja wajib untuk proyek **Content Planner**. Selalu baca dokumen ini di awal setiap sesi sebelum menulis atau mengubah kode.

## Sumber Kebenaran

- [prd.md](prd.md) — sumber kebenaran untuk fitur, peran, paket langganan, aturan bisnis, struktur fitur, dan rencana fase.
- [database.md](database.md) — sumber kebenaran untuk struktur tabel, relasi, indeks, enum, dan aturan migrasi MySQL/MariaDB.
- [design.md](design.md) — sumber kebenaran untuk tampilan, token warna tema gelap & terang, komponen, tata letak, responsivitas, aksesibilitas, dan tulisan antarmuka.

---

## Ringkasan Proyek & Stack

- **Proyek:** Content Planner, aplikasi langganan untuk mengelola konten media sosial. Dijual dengan paket **Starter** dan **Pro** (siklus **Bulanan** atau **Tahunan**). Pembayaran dicatat dan diperpanjang **manual oleh admin** (tanpa payment gateway). Pelanggan tidak dapat mendaftar sendiri.
- **Stack:** Laravel (versi stabil terbaru), Inertia.js, React dengan TypeScript (`strict`), Tailwind CSS, MySQL/MariaDB (XAMPP).
- **Yang sudah ada dan JANGAN dibuat ulang:** login dan panel admin **"Kelola pengguna"**. Hanya sesuaikan dan tambahkan sesuai dokumen (`prd.md` bagian 11).

---

## Aturan Produk

- **Isolasi data tenant (`workspace_id`):** Semua data pelanggan milik workspace (`workspace_id`). Semua query wajib dibatasi ke workspace lewat global scope dan dijaga policy. Controller **tidak pernah** menerima `workspace_id` dari input pengguna. Kebocoran data antar pelanggan adalah cacat paling serius.
- **Peran & Paket:** Peran terdiri dari `admin`, `owner`, dan `member`. Paket terdiri dari `starter` dan `pro`. Batas paket (akun, konten, anggota) dan mode baca saja ditegakkan di **SERVER**, bukan hanya disembunyikan di layar.
- **Tema (Gelap, Terang, Ikuti Sistem):** Semua warna dikendalikan melalui token CSS variables (`design.md` bagian 2) dengan atribut `data-theme="dark"` / `data-theme="light"`. **Dilarang menulis nilai hex langsung di komponen.**
- **Tipe data keuangan & tanggal:** Uang disimpan sebagai rupiah bulat (`BIGINT UNSIGNED`, tanpa desimal/float). Tanggal tayang dan masa aktif disimpan sebagai `DATE` (tanpa zona waktu).

---

## Aturan Kode

### Struktur & Bahasa
- **Susun per fitur:** Satu fitur satu folder di `app/Features/<Fitur>` dan `resources/js/features/<fitur>` (`prd.md` bagian 10). Hindari folder `utils` atau `helpers` yang campur aduk.
- **Bahasa:** Nama kode (class, method, variable, component, hook, type), nama tabel, kolom, dan komentar dalam **bahasa Inggris**. Teks antarmuka dalam **bahasa Indonesia** (sentence case, ramah orang awam).
- **Peta proyek:** Setiap fitur baru wajib ditambahkan ke `docs/PETA-PROYEK.md` (satu baris: *"kalau mau ubah X, buka file Y"*) dalam bahasa awam.

### Backend (Laravel)
- Gunakan **PHP backed enum** (`app/Enums/`).
- Gunakan **Form Request** untuk validasi semua input.
- Gunakan **Action class** untuk logika yang memiliki aturan bisnis.
- Gunakan **API Resource** untuk data keluar ke React.
- **Controller tipis:** tidak ada logika bisnis di controller.
- **Migration aman:** perubahan skema hanya lewat **migration baru**. Jangan ubah migration yang sudah dijalankan.
- **Pengujian:** setiap aturan bisnis penting wajib punya **feature test**. Pengujian **isolasi data** antar workspace wajib lulus.

### Frontend (React + TypeScript)
- TypeScript `strict`, **tanpa `any`**.
- Komponen kecil dengan satu tanggung jawab dan props bertipe eksplisit.
- Tidak ada logika bisnis di komponen React; pindahkan logika data ke **custom hook** di dalam folder fitur.
- Komponen dasar bersama diletakkan di `resources/js/components/ui` dan komponen domain bersama di `resources/js/components/domain`.

### Kebersihan Kode
- Tidak ada kode mati, `console.log` tertinggal, atau komentar yang hanya mengulang isi kode. Komentar hanya menjelaskan **"mengapa"** (*why*), bukan **"apa"** (*what*).

---

## Cara Kerja

1. **Patuhi cakupan:** Kerjakan hanya cakupan prompt yang diberikan. Jangan membangun fitur fase berikutnya (`prd.md` bagian 12).
2. **Rencana sebelum kode:** Sebelum menulis atau mengubah kode, jelaskan rencana singkat berisi daftar file yang akan dibuat atau diubah.
3. **Ringkasan setelah selesai:** Setelah selesai, rangkum hasil dan cara memeriksanya.
4. **Build aset terbaru:** Setiap selesai mengubah kode frontend, jalankan `npm run build` agar `public/build/` selalu sesuai kode terbaru.
5. **Keputusan di luar dokumen:** Bila ada keputusan teknis yang tidak tercakup di `prd.md`, `database.md`, atau `design.md`, pilih opsi paling sederhana dan catat di bagian **Keputusan** di bawah ini.
6. **Keamanan migrasi data:** Jangan menghapus atau mengubah data yang sudah ada tanpa migrasi yang bisa diuji di salinan database.

---

## Keputusan

- **Aturan perpindahan status terpusat (10 Des 2026):** Seluruh aturan transisi status konten ditempatkan di satu Action (`MoveContentToStatus`) agar mudah diubah dan dipakai bersama oleh Papan maupun form edit konten.
- **Font lokal tanpa CDN (10 Des 2026):** Font `Space Grotesk` (400, 500, 600) dimuat melalui `@fontsource/space-grotesk` dan dibundel Vite agar aplikasi berjalan mandiri tanpa ketergantungan CDN.
- **Hosting root Hostinger (10 Des 2026):** `index.php` dan `.htaccess` di root proyek menangani rewrite `/build/*` ke `public/build/*` serta memblokir akses web langsung ke `.env` dan direktori internal Laravel.
- **Pembayaran & Void dalam satu transaksi (10 Des 2026):** `RecordPayment` menyimpan snapshot harga saat dicatat sehingga perubahan harga paket di masa depan tidak memengaruhi riwayat lama; `VoidPayment` menandai void dengan alasan, menghapus periode terkait, dan menghitung ulang `expires_on`.
- **Pembersihan `workspaces:purge` menjaga arsip pembayaran (10 Des 2026):** Karena `payments.workspace_id` memakai `RESTRICT`, `workspaces:purge` menghapus data operasional dan pengguna secara permanen, lalu hanya melakukan `forceDelete` pada baris `workspaces` bila belum memiliki baris `payments`.
- **Cache pengaturan sistem (10 Des 2026):** `AppSetting::allCached()` menyimpan pengaturan sistem di cache aplikasi dan otomatis dibersihkan saat admin menyimpan perubahan di `/admin/settings`.
- **Keamanan impersonate di middleware (10 Des 2026):** `HandleImpersonation` menegakkan timeout 30 menit tidak aktif, menolak semua aksi tulis di mode `read_only`, dan memblokir aksi sensitif (ubah email/sandi, kelola tim, ekspor data, rute admin) di kedua mode.

---

## Yang Sengaja Ditunda (Di Luar Lingkup)

- Integrasi *payment gateway* otomatis (pembayaran tetap dicatat manual oleh admin).
- Impor data JSON untuk workspace multi-pelanggan (ekspor JSON/CSV tersedia untuk Owner; pelanggan baru mengisi data dari awal).
- Pengiriman pengingat masa aktif melalui email/WhatsApp otomatis (notifikasi berjalan di dalam aplikasi).
- Integrasi API langsung ke platform media sosial (data report diinput manual).
- Peran tambahan selain `admin`, `owner`, dan `member` (misalnya peninjau/klien eksternal).
