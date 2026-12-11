# Panduan Admin — Content Planner

Panduan ini ditujukan untuk admin pengelola aplikasi. Tidak diperlukan pengetahuan pemrograman untuk menjalankan tugas harian di panel admin.

---

## 1. Membuat & Mengirim Token Pendaftaran ke Pembeli

1. Buka tab **Token** -> klik **Buat token**.
2. Pilih **Paket** (**Starter** atau **Pro**), **Siklus**, **Jumlah periode**, dan **Jumlah token** (1 sampai 100).
3. *(Opsional)* Isi **Label** (misalnya nama pembeli), **Berlaku sampai**, dan centang **Catat pembayaran sekaligus** (bisa memakai kupon) jika pembeli sudah membayar.
4. Klik **Buat token**.
5. Di daftar token atau kotak hasil batch, klik **Salin pesan** untuk menyalin teks siap kirim berisi kode redeem dan tautan `/daftar` ke WhatsApp pembeli.

---

## 2. Mencabut Token atau Menutup Pendaftaran

### Mencabut Token yang Belum Dipakai
1. Di tab **Token**, cari kode yang ingin dibatalkan, lalu klik **...** -> **Cabut token**.
2. Isi **Alasan pencabutan** (wajib). Jika token tersebut punya catatan pembayaran prabayar, centang opsi **Batalkan pembayaran terkait** bila perlu.
3. Klik **Cabut token**. Token yang sudah **Terpakai** tidak bisa diubah atau dicabut.

### Menutup / Membuka Pendaftaran Pelanggan Baru
1. Buka tab **Pengaturan**.
2. Hilangkan centang pada **Buka pendaftaran token pelanggan baru** untuk menutup pendaftaran sementara (halaman `/daftar` akan menampilkan pesan tutup), lalu klik **Simpan pengaturan**.

---

## 3. Membuat Pelanggan Baru Secara Manual

1. Masuk ke halaman admin, buka tab **Pengguna**.
2. Klik tombol **Tambah pelanggan**.
3. Isi **Nama**, **Email**, dan **Kata sandi awal** (minimal 8 karakter).
4. Pilih **Paket** (**Starter** atau **Pro**) dan **Siklus** (**Bulanan** atau **Tahunan**).
5. Atur **Tanggal mulai** dan **Masa aktif sampai** (untuk paket Pro, isi **Paket anggota tambahan** jika pelanggan membeli tambahan kuota tim).
6. *(Opsional)* Centang **Catat pembayaran awal sekaligus** jika pelanggan sudah membayar saat dibuat, lalu pilih metode pembayaran dan tanggal bayar.
7. Klik **Simpan pelanggan**.

---

## 2. Mencatat Pembayaran & Memperpanjang Langganan

1. Di tab **Pengguna**, cari baris pelanggan yang ingin diperpanjang.
2. Klik **+1 Bulan** atau **+1 Tahun** (keduanya membuka dialog **Catat pembayaran dan perpanjang** dengan siklus terisi).
3. Pastikan **Paket**, **Siklus**, dan **Jumlah periode** sudah benar.
4. Pilih **Metode** pembayaran, **Tanggal bayar**, dan tambahkan **Catatan** atau **Bukti bayar** (JPG/PNG/PDF, opsional).
5. Periksa bagian **Rincian** dan **Masa aktif baru** yang tampil di bawah form:
   - Jika paket masih aktif, masa aktif baru menyambung dari tanggal berakhir lama.
   - Jika paket sudah habis, masa aktif baru dihitung mulai hari ini.
6. *(Opsional)* Jika perpanjangan bersifat hadiah/kompensasi tanpa biaya, centang **Perpanjang gratis**, lalu isi **Alasan perpanjangan gratis** (wajib).
7. Klik **Simpan pembayaran**.

---

## 3. Membatalkan Pembayaran yang Salah

Pembayaran tidak pernah dihapus agar riwayat keuangan tetap rapi. Jika salah input:

1. Buka tab **Pembayaran** (atau klik ikon **...** pada baris pelanggan -> **Riwayat pembayaran**).
2. Temukan transaksi yang keliru, lalu klik **Batalkan**.
3. Isi **Alasan pembatalan** dengan jelas (misalnya: *"Salah nominal transfer"*).
4. Klik **Konfirmasi pembatalan**.
5. Status pembayaran berubah menjadi **Dibatalkan** dan masa aktif pelanggan otomatis dihitung ulang dari periode tersisa.

---

## 4. Memakai Kupon saat Mencatat Pembayaran

1. Untuk membuat kupon baru, buka tab **Kupon** -> klik **Tambah kupon**.
2. Isi **Nama kupon**, **Kode kupon** (otomatis huruf besar), **Jenis** (**Persen**, **Potongan nominal**, atau **Gratis hari**), dan **Nilai**.
3. Atur batasan bila perlu (paket tertentu, siklus tertentu, tanggal berlaku, batas total pemakaian, atau **Satu kali per pelanggan**), lalu klik **Simpan kupon**.
4. Saat mencatat pembayaran pelanggan di dialog **Catat pembayaran**, masukkan kode kupon di kolom **Kupon** lalu klik **Terapkan**.
5. Pastikan potongan harga atau tambahan hari gratis tampil di bagian **Rincian** sebelum klik **Simpan pembayaran**.

---

## 5. Menambah Paket Anggota Tim (Khusus Pro)

1. Di tab **Pengguna**, klik **Ubah** pada baris pelanggan **Pro** (atau isi saat mencatat perpanjangan di dialog **Catat pembayaran**).
2. Ubah angka **Paket anggota tambahan** (1 paket = 5 anggota sesuai pengaturan paket Pro).
3. Klik **Simpan pelanggan** atau **Simpan pembayaran**. Kuota tim pelanggan langsung bertambah.

---

## 6. Menonaktifkan, Mengaktifkan, atau Menghapus Pelanggan

1. Di tab **Pengguna**, klik ikon titik tiga (**...**) pada baris pelanggan.
2. Pilih **Nonaktifkan** untuk menangguhkan akses pelanggan (pelanggan tidak bisa masuk dan mendapat pesan *"Akun dinonaktifkan. Hubungi admin."*). Pilih **Aktifkan** untuk memulihkan akses.
3. Untuk menghapus pelanggan, pilih **Hapus pelanggan** di bagian bawah menu **...**. Data masuk ke masa tunggu penghapusan lunak (default 30 hari) sebelum dibersihkan permanen oleh sistem.

---

## 7. Masuk Sebagai Pengguna (Impersonate) untuk Membantu

Gunakan fitur ini jika pelanggan meminta bantuan langsung di akunnya:

1. Di tab **Pengguna**, klik **Masuk sebagai** pada baris pelanggan.
2. Pilih mode akses:
   - **Hanya lihat** *(disarankan)*: Anda hanya bisa melihat layar pelanggan tanpa mengubah data apa pun.
   - **Bisa ubah**: Anda bisa membantu mengedit konten/report, namun aksi sensitif (ubah email/sandi, kelola tim, ekspor data) tetap diblokir.
3. Isi **Alasan masuk** (minimal 10 karakter), lalu klik **Masuk sekarang**.
4. Selama sesi berlangsung, banner merah tetap tampil di bagian atas layar beserta sisa waktu (sesi otomatis berakhir setelah 30 menit tidak aktif).
5. Jika sudah selesai membantu, klik **Keluar dari mode ini** pada banner merah untuk kembali ke panel admin.

---

## 8. Membuat Pengumuman

1. Buka tab **Pengumuman** -> klik **Buat pengumuman**.
2. Isi **Judul** dan **Isi pengumuman**.
3. Pilih **Tingkat**:
   - **Info**: muncul di daftar Pemberitahuan pelanggan.
   - **Penting**: muncul di Pemberitahuan **dan** tampil sebagai banner pengingat di atas aplikasi sampai pelanggan menandainya sudah dibaca.
4. Pilih **Target** (**Semua pelanggan**, **Paket tertentu**, atau **Pelanggan tertentu**) serta periode tampil.
5. Klik **Simpan pengumuman**. Anda dapat melihat jumlah pengguna yang sudah membaca pada kolom **Pembaca**.

---

## 9. Membaca Ringkasan Bisnis

1. Buka tab **Ringkasan**.
2. Periksa 7 kartu angka di bagian atas (arahkan kursor ke ikon **i** di tiap kartu untuk membaca rumus perhitungannya):
   - **Pelanggan berbayar**, **Akan habis**, **Sudah habis**, **Pendapatan bulan ini**, **Pendapatan bulan lalu**, **MRR** (pendapatan bulanan berulang), dan **Churn bulan lalu**.
3. Lihat grafik **Pendapatan 12 bulan terakhir** dan **Pelanggan aktif 12 bulan terakhir**.
4. Gunakan tabel **Akan habis** di bagian bawah untuk langsung klik **Perpanjang** bagi pelanggan yang masa aktifnya hampir selesai.

---

## 10. Cadangan & Pemulihan Database

### Menjalankan Cadangan Otomatis (Scheduler)
Pastikan pengaturan `.env` sudah mencantumkan `BACKUP_MYSQLDUMP_PATH` dan `BACKUP_KEEP_FILES=14`, lalu jadwalkan perintah harian:
- **Windows (Task Scheduler untuk XAMPP):** jalankan `C:\xampp\php\php.exe` dengan argumen `artisan schedule:run` setiap menit di folder proyek.
- **Linux (`cron`):**
  ```cron
  * * * * * cd /path/ke/planner-app && php artisan schedule:run >> /dev/null 2>&1
  ```

Untuk membuat cadangan secara manual kapan saja:
```bash
php artisan backup:database
```
File disimpan di `storage/app/backups/` dengan format `db-YYYY-MM-DD_HH-MM-SS.sql` (di luar folder publik).

### Memulihkan Database dari File Cadangan
1. Buat database kosong baru melalui phpMyAdmin atau terminal MySQL:
   ```sql
   CREATE DATABASE content_planner_restore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Impor file `.sql` dari `storage/app/backups/`:
   ```bash
   # Windows (XAMPP)
   C:\xampp\mysql\bin\mysql.exe -u root content_planner_restore < storage\app\backups\db-2026-12-10_00-00-00.sql

   # Linux
   mysql -u root -p content_planner_restore < storage/app/backups/db-2026-12-10_00-00-00.sql
   ```
3. Periksa data di database baru sebelum mengarahkan `.env` produksi ke database tersebut.
