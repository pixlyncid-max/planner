# Panduan Rilis Android (PWA & Google Play Store via TWA)

Dokumen ini berisi langkah-langkah non-kode untuk mengemas aplikasi web **Content Planner** menjadi aplikasi Android yang dapat dipasang langsung maupun diterbitkan ke **Google Play Store** menggunakan **Trusted Web Activity (TWA)**.

> **Penting:** XAMPP lokal (`http://localhost` atau IP LAN `http://192.168.x.x`) **tidak dapat** digunakan untuk menguji pemasangan TWA atau rilis Play Store. TWA mewajibkan domain publik dengan sertifikat **HTTPS** yang valid.

---

## 1. Syarat Teknis PWA Sebelum Dikemas

Pastikan domain produksi sudah aktif dan memenuhi semua syarat berikut:

1. **HTTPS aktif** dengan sertifikat SSL valid (tanpa peringatan browser).
2. **`/manifest.webmanifest`** dapat diakses publik (HTTP 200) dengan:
   - `name` dan `short_name`
   - `start_url`: `/dashboard`
   - `display`: `standalone`
   - `theme_color` & `background_color`
   - Ikon `192x192` dan `512x512` (termasuk varian `maskable`).
3. **Service Worker (`/sw.js`)** terdaftar dan hanya meng-cache cangkang aplikasi/aset statis + halaman `/offline` (tidak meng-cache data pelanggan).
4. **Halaman `/offline`** tampil bersih dengan pesan *"Tidak ada koneksi. Coba lagi"*.

---

## 2. Mengemas Menjadi Android App Bundle (`.aab`) dengan Bubblewrap

1. Pasang Node.js (LTS) dan **Bubblewrap CLI**:
   ```bash
   npm install -g @bubblewrap/cli
   ```
2. Inisialisasi proyek TWA dari manifest produksi:
   ```bash
   mkdir content-planner-twa && cd content-planner-twa
   bubblewrap init --manifest=https://domain-anda.com/manifest.webmanifest
   ```
   Isi detail aplikasi:
   - **Package ID**: misalnya `com.namastudio.contentplanner`
   - **Display mode**: `standalone`
   - **Status bar / Navigation bar color**: `#0B1210`
3. Bangun file `.aab` (untuk Play Store) dan `.apk` (untuk uji di perangkat):
   ```bash
   bubblewrap build
   ```
   Simpan file keystore (`android.keystore`) beserta kata sandinya di tempat aman — kehilangan keystore berarti tidak bisa memperbarui aplikasi di Play Store.

---

## 3. Verifikasi Domain dengan Digital Asset Links

Agar bilah alamat Chrome hilang sepenuhnya saat aplikasi dibuka, Google Chrome memeriksa file verifikasi kepemilikan domain:

1. Ambil SHA-256 fingerprint dari keystore rilis:
   ```bash
   keytool -list -v -keystore android.keystore -alias android
   ```
2. Buat file di server web pada URL **`https://domain-anda.com/.well-known/assetlinks.json`** (dengan `Content-Type: application/json`):
   ```json
   [
     {
       "relation": ["delegate_permission/common.handle_all_urls"],
       "target": {
         "namespace": "android_app",
         "package_name": "com.namastudio.contentplanner",
         "sha256_cert_fingerprints": [
           "AA:BB:CC:...:ZZ"
         ]
       }
     }
   ]
   ```
3. Uji dengan mengakses `https://domain-anda.com/.well-known/assetlinks.json` di browser — pastikan tampil HTTP 200 dan JSON valid tanpa redirect.

---

## 4. Aset & Akun Google Play Console

Siapkan sebelum mengunggah `.aab` ke Google Play Console:

1. **Akun Google Play Developer** (biaya registrasi satu kali).
2. **Ikon toko**: `512 x 512 px` PNG (tanpa sudut membulat manual, Play Store memotong otomatis).
3. **Feature graphic**: `1024 x 500 px` PNG/JPG.
4. **Tangkapan layar HP**: minimal 2–4 gambar ukuran 9:16 (misalnya dari layar `390 x 844 px` Dashboard, Calendar, Content Planner, dan Checklist To Do).
5. **Kebijakan privasi** (URL halaman publik) dan **Data Safety form** (jelaskan bahwa aplikasi menyimpan akun, konten, dan preferensi pengguna di server terenkripsi HTTPS).
6. Unggah file `.aab` ke jalur **Internal Testing** terlebih dahulu untuk diuji di perangkat Android sungguhan sebelum dipromosikan ke **Production**.

---

## 5. Daftar Uji Manual di Perangkat Android Sungguhan

Lakukan pengujian ini di HP Android (Chrome) pada domain HTTPS:

- [ ] Buka aplikasi di lebar `360 px` / `390 px` / `412 px`: tidak ada gulir horizontal pada halaman.
- [ ] Bilah atas (56 px), bilah bawah 5 menu, dan tombol `+` mengambang tidak tertutup poni/bar gestur navigasi.
- [ ] Ketuk tombol `+` -> BottomSheet muncul (Konten baru, Report baru, Tugas baru) dan mengarah ke form yang langsung terbuka.
- [ ] Form slide-over terbuka penuh layar dengan tombol simpan menempel di bawah.
- [ ] Pengaturan -> bagian **Lainnya** menampilkan Report, Akun media sosial, Pilar konten, Template checklist, dan Tim (untuk Owner Pro).
- [ ] Tombol **Pasang aplikasi** muncul di Pengaturan -> memasang ikon ke layar utama dan membuka aplikasi dalam mode `standalone`.
- [ ] Matikan Wi-Fi & data seluler -> muat ulang halaman -> tampil halaman offline dengan maskot, *"Tidak ada koneksi. Coba lagi"*, dan tombol **Coba lagi**.
- [ ] Aktifkan mode **Hemat** -> gulir daftar konten panjang terasa ringan tanpa blur kaca.
