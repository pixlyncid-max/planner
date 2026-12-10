# CLAUDE.md

Panduan kerja wajib untuk proyek **Content Planner**. Selalu baca dokumen ini di awal sesi sebelum menulis atau mengubah kode.

## Sumber Kebenaran

- [prd.md](prd.md) — sumber kebenaran untuk fitur, model data, aturan bisnis, rute, fase pengerjaan, dan kriteria penerimaan.
- [design.md](design.md) — sumber kebenaran untuk tampilan, token visual, komponen, tata letak, responsivitas, aksesibilitas, dan tulisan antarmuka.

---

## Ringkasan Proyek & Stack

- **Proyek:** Content Planner, aplikasi perencanaan konten untuk 1 pengguna (tanpa peran, tanpa registrasi publik).
- **Stack:** Laravel (versi stabil terbaru), Inertia.js, React dengan TypeScript (`strict`), Tailwind CSS, MySQL (XAMPP).
- **Tema:** **Dark theme SAJA.** Jangan buat light mode dan jangan buat toggle tema. Semua keputusan visual (token, komponen, tata letak, tulisan antarmuka) mengikuti `design.md`. Gunakan token lewat CSS variables (`resources/js/styles/tokens.css`), **jangan menulis nilai hex langsung di komponen**.

---

## Aturan Kode

### Bahasa & Penamaan
- Nama kode (class, method, variable, component, hook, type), nama tabel, kolom, route name, dan komentar: **bahasa Inggris**.
- Teks antarmuka (label, tombol, placeholder, toast, pesan galat, keadaan kosong): **bahasa Indonesia** (sentence case, mengacu pada `design.md` bagian 6).
- URL publik mengikuti tabel rute di `prd.md` bagian 8 (`/`, `/login`, `/konten`, `/pilar`, `/pengaturan`).

### Backend (Laravel)
- Gunakan **PHP backed enum** untuk `ContentStatus`, `ContentFormat`, dan `Platform`.
- Gunakan **Form Request** untuk validasi semua input.
- Gunakan **Action class** untuk logika yang memiliki aturan bisnis (misalnya `MoveContentToStatus`).
- Gunakan **API Resource** untuk membentuk data yang dikirim ke React.
- **Controller tipis:** tidak ada logika bisnis di controller.
- Setiap perubahan skema database wajib melalui **migration**. Jangan ubah migration yang sudah dijalankan; buat migration baru.
- Gunakan eager loading untuk mencegah N+1 dan hitung ringkasan di database.
- Tulis **feature test** untuk aturan bisnis penting (perpindahan status, penghitungan target mingguan, ekspor/impor, dan filter).

### Frontend (React + TypeScript)
- TypeScript `strict`, **tanpa `any`**.
- Komponen kecil dengan satu tanggung jawab dan props bertipe eksplisit.
- Tidak ada logika bisnis di komponen React; pisahkan logika data dan state ke **custom hook**.
- Satu set komponen dasar (`Components/ui/` dan `Components/domain/`) dipakai bersama oleh Tabel, Papan, dan Kalender.
- Aksesibilitas: semua aksi dapat dijangkau keyboard (termasuk geser kartu Papan dan chip Kalender), fokus terlihat jelas, label ARIA pada ikon/elemen interaktif, hormati `prefers-reduced-motion`.

### Kebersihan Kode
- Tidak ada kode mati (unused imports, unused variables, dead branches).
- Tidak ada `console.log` tertinggal.
- Tidak ada komentar yang hanya mengulang isi kode; komentar hanya menjelaskan alasan (*why*) bila tidak langsung terlihat dari kode.

---

## Cara Kerja

1. **Patuhi cakupan:** Kerjakan hanya cakupan prompt yang diberikan. Jangan membangun fitur fase berikutnya (`prd.md` bagian 10).
2. **Rencana sebelum kode:** Sebelum menulis atau mengubah kode, jelaskan rencana singkat berisi daftar file yang akan dibuat atau diubah.
3. **Ringkasan setelah selesai:** Setelah selesai, rangkum apa yang dibuat/diubah dan cara memeriksanya (perintah test/verifikasi yang dijalankan).
4. **Build aset terbaru untuk GitHub/Hostinger:** Setiap selesai mengubah kode frontend, selalu jalankan `npm run build` agar folder `public/build/` selalu mutakhir dan siap di-commit serta di-push ke GitHub.
5. **Keputusan di luar PRD:** Bila ada keputusan teknis atau perilaku yang tidak tercakup di `prd.md`, pilih opsi paling sederhana, lalu catat di bagian **Keputusan** di bawah ini.

---

## Keputusan

- **Aturan perpindahan status terpusat (10 Des 2026):** Seluruh aturan transisi status (`Review` butuh checklist lengkap bila ada item, `Terjadwal` butuh tanggal tayang & caption, `Terbit` butuh tanggal tayang, mundur selalu diizinkan) ditempatkan di `App\Actions\Contents\MoveContentToStatus` dan dipakai bersama oleh drag-and-drop Papan (`PATCH /contents/{content}/move`) maupun form edit konten (`PUT /contents/{content}`).
- **Lokasi cadangan otomatis (10 Des 2026):** `planner:backup` menyimpan file snapshot langsung ke `storage/app/backups` (bukan `storage/app/private` bawaan disk `local` Laravel 12) agar sesuai dengan spesifikasi `prd.md` bagian 4.9.
- **Jam tayang & penjadwalan ulang (10 Des 2026):** Kolom `publish_at` disimpan sebagai `datetime` dengan default `00:00:00` saat dibuat dari input tanggal UI. Saat konten digeser di Kalender (`PATCH /contents/{content}/reschedule`), komponen jam yang sudah ada dipertahankan.
- **Pengelolaan pilar & template (10 Des 2026):** Pembuatan pilar cepat tersedia inline di dalam `ContentSlideOver` (`POST /pillars`), sedangkan pengelolaan template checklist per format dan ekspor/impor data ditempatkan di `/pengaturan`. Halaman `/pilar` berfokus pada ringkasan bulanan per pilar.
- **Font lokal tanpa CDN (10 Des 2026):** Font `Space Grotesk` (400, 500, 600) dimuat melalui paket `@fontsource/space-grotesk` dan dibundel Vite agar aplikasi berjalan mandiri secara lokal maupun offline.

## Hal yang Sengaja Ditunda

Mengacu pada `prd.md` bagian 2 (di luar lingkup saat ini):
- Multi-pengguna, peran/hak akses, komentar, dan riwayat perubahan (*audit log*).
- Posting otomatis ke API platform media sosial.
- Analitik performa konten (likes, reach, engagement).
- Unggah file aset (aset tetap berupa tautan eksternal seperti Drive/Canva).
- Light mode dan tombol ganti tema.
- Aplikasi mobile native (web responsif tetap mendukung layar kecil mulai `390 px`).
