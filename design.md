# Design — Content Planner

Sistem desain untuk `prd.md` (draf 2). Mendukung **tema gelap dan terang**. Halaman admin memakai gaya yang sudah ada dan hanya menambah komponen yang diuraikan di bagian 8.

| | |
|---|---|
| Tema | Gelap, terang, ikuti sistem (default) |
| Karakter | Alat kerja yang tenang, padat informasi, mudah dipahami orang awam |
| Prioritas layar | Desktop 1440 px, tetap nyaman di 390 px |
| Ikon | `lucide-react`, 16 px, garis 1.5 |
| Grafik | Recharts |

---

## 1. Arah desain

**Ciri utama: warna akun.** Setiap akun media sosial punya satu warna yang mengikuti kontennya: chip di Content Planner, chip di Calendar, bar target di Dashboard, dan titik di filter akun. Pengguna mengenali konten milik akun mana tanpa membaca. Hal lain dibuat tenang.

**Pemakaian warna**
1. Warna akun menandai akun.
2. Warna status menandai tahap konten (Ide sampai Terbit) dan status tugas.
3. Aksen biru hanya untuk tombol utama, cincin fokus, penanda hari ini, dan teks terpilih.
4. Selain itu netral.

**Mudah dipahami orang awam**
- Menu sedikit dan berurutan menurut alur kerja. Satu halaman satu tujuan.
- Istilah sehari-hari. Bila ada istilah teknis (engagement rate, content pillar), beri penjelasan satu kalimat lewat ikon tanda tanya (tooltip).
- Setiap keadaan kosong menjelaskan apa yang bisa dilakukan berikutnya.
- Setiap pesan galat menyebut penyebab dan cara memperbaikinya.
- Tombol memakai kata kerja yang jelas ("Simpan konten"), bukan istilah umum ("Submit", "OK").

**Yang dihindari:** huruf kapital semua dan label hiasan, gradien dekoratif, semua elemen berkartu dengan radius dan bayangan sama, animasi masuk dekoratif, panah `→` di semua tombol.

## 2. Tema

### 2.1 Mekanisme
- Atribut `data-theme="dark"` atau `data-theme="light"` pada elemen `<html>`.
- Pilihan pengguna (`system`, `light`, `dark`) disimpan di `users.theme_preference`.
- Server menulis atribut sesuai pilihan. Untuk `system`, skrip kecil di `<head>` (sebelum CSS dimuat) menyetel atribut dari `prefers-color-scheme` agar tidak berkedip.
```html
<script>
  (function () {
    var pref = document.documentElement.dataset.themePref || 'system';
    var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = pref === 'system' ? (dark ? 'dark' : 'light') : pref;
  })();
</script>
```
- Pengaturan tema ada di menu pengguna (pintasan) dan di Pengaturan, tiga pilihan: Ikuti sistem, Terang, Gelap.
- `color-scheme: dark` atau `light` disetel sesuai tema supaya scrollbar, input, dan kontrol bawaan browser ikut berubah.
- Komponen tidak boleh memakai hex langsung. Semua lewat token.

### 2.2 Token warna

| Token | Gelap | Terang | Dipakai untuk |
|---|---|---|---|
| `--bg` | `#1f1f1e` | `#fbfaf8` | latar utama |
| `--sidebar` | `#191918` | `#f3f2ee` | latar sidebar |
| `--surface` | `#262625` | `#ffffff` | kartu, panel, input |
| `--surface-hover` | `#2d2d2c` | `#f1f0ec` | hover |
| `--surface-active` | `#343433` | `#e8e6e0` | item aktif |
| `--border` | `#323231` | `#e4e2dc` | garis |
| `--border-strong` | `#454543` | `#cfccc4` | garis tegas, hover |
| `--text` | `#ececea` | `#1c1c1b` | teks utama |
| `--text-muted` | `#8f8f8c` | `#6b6a66` | teks sekunder |
| `--text-faint` | `#6b6b69` | `#9a9893` | placeholder, nonaktif |
| `--accent` | `#6f9bff` | `#3b6fe0` | tombol utama, fokus |
| `--accent-text` | `#0f1a33` | `#ffffff` | teks di atas aksen |
| `--danger` | `#e5605a` | `#c9372f` | bahaya, galat |
| `--success` | `#3fa56a` | `#2c8a55` | berhasil |
| `--scrim` | `rgba(0,0,0,.55)` | `rgba(0,0,0,.35)` | lapisan di belakang modal |
| `--shadow-float` | `0 8px 24px rgba(0,0,0,.45)` | `0 8px 24px rgba(0,0,0,.14)` | elemen melayang |
| `--chip-mix` | `white` | `black` | pencampur teks chip |
| `--chip-mix-pct` | `28%` | `34%` | persentase pencampur |

```css
:root[data-theme="dark"]  { color-scheme: dark;  --bg:#1f1f1e; /* ... token lain kolom Gelap */ }
:root[data-theme="light"] { color-scheme: light; --bg:#fbfaf8; /* ... token lain kolom Terang */ }
```

### 2.3 Warna status
Titik dan garis memakai warna dasar. Teks chip memakai varian `fg` agar terbaca di tema masing-masing.

| Status konten | Dasar | `fg` gelap | `fg` terang |
|---|---|---|---|
| Ide | `#8c8c88` | `#a3a39f` | `#6b6b67` |
| Produksi | `#e8883a` | `#f0a05c` | `#b4580f` |
| Review | `#9b6ee8` | `#b79af0` | `#7342c9` |
| Terjadwal | `#4a86f0` | `#7aa5f5` | `#2a62c9` |
| Terbit | `#3fa56a` | `#5fc088` | `#22794a` |

| Status tugas | Titik |
|---|---|
| Belum mulai | abu (`#8c8c88`) |
| Berjalan | biru (`#4a86f0`) |
| Tertunda | oranye (`#e8883a`) |
| Selesai | hijau (`#3fa56a`) |
| Terlambat (penanda tambahan) | merah (`--danger`) |

### 2.4 Warna akun dan pilar
Delapan preset (dipilih lewat swatch, tidak ada input hex bebas): oranye `#e8883a`, ungu `#9b6ee8`, biru `#4a86f0`, hijau `#3fa56a`, merah muda `#e56ba0`, teal `#2fb5a8`, kuning `#d9b13b`, merah `#e5605a`.

**Rumus chip** (berlaku untuk chip akun, pilar, dan status):
```css
.chip {
  background: color-mix(in srgb, var(--c) 14%, transparent);
  color: color-mix(in srgb, var(--c) calc(100% - var(--chip-mix-pct)), var(--chip-mix));
}
```
Di tema gelap teks dicampur putih, di tema terang dicampur hitam, sehingga warna yang sama terbaca di keduanya.

> Angka kontras perkiraan. Uji semua kombinasi chip (8 warna akun dan 5 status) di kedua tema dengan alat pengecek kontras. Target minimal 4.5:1 untuk teks 12 sampai 13 px.

### 2.5 Warna grafik
| Token | Gelap | Terang |
|---|---|---|
| `--chart-1` (utama) | `#6f9bff` | `#3b6fe0` |
| `--chart-2` | `#e8883a` | `#c76a1c` |
| `--chart-3` | `#3fa56a` | `#2c8a55` |
| `--chart-4` | `#9b6ee8` | `#7a4bd1` |
| `--chart-5` | `#e56ba0` | `#c24a82` |
| `--chart-6` | `#2fb5a8` | `#1f8f85` |
| `--chart-grid` | `--border` | `--border` |
| `--chart-axis` | `--text-muted` | `--text-muted` |

Bila grafik dipecah per akun, seri memakai warna akun. Bila satu metrik, pakai `--chart-1`.

## 3. Tipografi, jarak, radius, gerak

**Huruf:** satu keluarga geometris grotesk (Space Grotesk, atau yang paling dekat dengan tampilan admin yang sudah ada), bobot 400, 500, 600, dimuat lokal. Fallback `system-ui, sans-serif`.

| Peran | Ukuran / tinggi baris | Bobot |
|---|---|---|
| Judul halaman | 28 / 34 | 600 |
| Judul panel | 20 / 28 | 600 |
| Sub-judul | 16 / 24 | 500 |
| Isi | 14 / 22 | 400 |
| Tabel dan kontrol | 13 / 20 | 400 / 500 |
| Label kecil, chip | 12 / 16 | 500 |
| Angka besar kartu ringkasan | 28 / 32 | 600 |

Angka memakai `font-variant-numeric: tabular-nums`. Semua teks sentence case.

**Jarak:** kelipatan 4 px (4, 8, 12, 16, 20, 24, 32, 40).

**Radius berjenjang:** chip 4 px, tombol dan input 6 px, kartu 8 px, panel dan modal 12 px.

**Elevasi:** lapisan dibedakan lewat warna permukaan dan garis. Bayangan hanya untuk elemen melayang (dropdown, kartu diseret, toast), memakai `--shadow-float`.

**Gerak:** 120 ms (cepat) dan 180 ms (biasa), kurva `cubic-bezier(.2,.7,.2,1)`. Hanya sebagai jawaban atas aksi (panel masuk, kartu diseret, toast). Hormati `prefers-reduced-motion`. Pergantian tema tidak dianimasikan.

## 4. Kerangka aplikasi pelanggan

```
+------------------+------------------------------------------------------------+
| Content Planner  |  Dashboard              [Semua akun v]  [lonceng] [avatar v]|
|                  |  ----------------------------------------------------------|
|  Dashboard       |                                                            |
|  Content Planner |            isi halaman                                     |
|  Calendar        |                                                            |
|  Checklist To Do |                                                            |
|  Report          |                                                            |
|  Tim             |                                                            |
|  Pengaturan      |                                                            |
|                  |                                                            |
| +--------------+ |                                                            |
| | Paket Pro    | |                                                            |
| | s.d. 10 Des  | |                                                            |
| | 19 hari lagi | |                                                            |
| +--------------+ |                                                            |
+------------------+------------------------------------------------------------+
```

| Elemen | Aturan |
|---|---|
| Sidebar | lebar 236 px, menu satu tingkat. Menu aktif diberi latar `--surface-active`. "Tim" hanya tampil untuk Owner paket Pro |
| Kotak paket (bawah sidebar) | hanya Owner. Menampilkan nama paket, tanggal berakhir, sisa hari. Berubah menjadi peringatan (teks `--danger`) saat 7 hari terakhir |
| Header | judul halaman di kiri. Di kanan: **dropdown filter akun** (pada Dashboard, Content Planner, Calendar, Report, Checklist To Do), lonceng, menu avatar |
| Dropdown akun | pilihan "Semua akun" dan satu baris per akun dengan titik warnanya. Pilihan disimpan di URL (`?akun=3`) dan dipertahankan saat berpindah halaman |
| Menu avatar | nama, tema (3 pilihan), Pengaturan, Keluar |
| Padding isi | 32 px horizontal, 28 px atas |
| Layar di bawah 1024 px | sidebar jadi drawer dengan tombol menu di header |

**Banner (di atas header, lebar penuh)**
| Jenis | Tampilan |
|---|---|
| Paket akan habis | latar kuning lembut, ikon jam, "Paket Pro berakhir 3 hari lagi. Hubungi admin untuk memperpanjang." + tombol Hubungi admin, bisa ditutup (muncul lagi besok) |
| Mode baca saja | latar abu, "Paket Anda sudah berakhir. Data tetap bisa dilihat dan diunduh." |
| Pengumuman penting | latar biru lembut, judul, tombol Tandai sudah dibaca |
| Impersonate (admin) | latar merah tegas, tidak bisa ditutup (bagian 8.3) |

## 5. Komponen dasar

### 5.1 Tombol
| Varian | Latar | Teks | Dipakai untuk |
|---|---|---|---|
| Primary | `--accent` | `--accent-text` | satu aksi utama per layar |
| Secondary | `--surface` + garis | `--text` | aksi lain |
| Ghost | transparan | `--text-muted` jadi `--text` saat hover | aksi ringan, ikon |
| Danger | transparan, teks `--danger` | | hapus, nonaktifkan |

Tinggi 32 px, padding horizontal 12 px, teks 13 px bobot 500. Nonaktif: opasitas 45%. Tombol yang memproses menampilkan spinner kecil tanpa mengubah lebarnya.

### 5.2 Input
Latar `--surface`, garis `--border`, radius 6 px, tinggi 32 px (textarea minimal 3 baris), placeholder `--text-faint`. Hover garis `--border-strong`. Fokus cincin aksen 2 px. Galat: garis `--danger` dan pesan 12 px di bawah field. Setiap field punya label di atasnya (bukan hanya placeholder), dan teks bantu 12 px `--text-muted` bila perlu.

### 5.3 Chip
Tinggi 20 px, padding 0 8 px, radius 4 px, teks 12 px bobot 500, rumus bagian 2.4.
- **Chip akun:** nama akun lalu platform kecil (11 px, opasitas 70%).
- **Chip status:** titik 6 px (warna dasar) + label (`fg`).
- **Chip pilar:** nama pilar.

### 5.4 Dropdown filter
Tombol 32 px berisi label dan panah. Panel dropdown di tingkat "melayang", maksimal 8 baris terlihat lalu bisa digulir, baris terpilih diberi centang. Dapat dioperasikan dengan keyboard (panah, Enter, Esc).

### 5.5 Tab dan segmented control
Tab tampilan (Tabel, Papan): teks 14 px, aktif `--text` dengan garis bawah 2 px berwarna teks (bukan aksen). Pilihan 2 sampai 4 opsi pendek (periode 7/30/90 hari) memakai segmented control dengan latar `--surface-active` pada opsi terpilih.

### 5.6 Modal, slide-over, toast
- **Slide-over:** lebar 480 px dari kanan, radius kiri 12 px, di atas `--scrim`. Menutup dengan Esc, klik scrim, dan tombol tutup. Menjebak fokus dan mengembalikannya saat tertutup. Footer menempel dengan aksi utama di kiri dan Hapus di kanan.
- **Modal:** lebar 400 sampai 520 px, radius 12 px, padding 24 px.
- **Toast:** kanan bawah, lebar maksimal 360 px, hilang sendiri 4 detik. Galat tidak hilang sendiri. Toast hapus menyertakan tombol **Urungkan**.

### 5.7 Keadaan kosong
Satu kalimat penjelasan dan satu tombol aksi, tanpa ilustrasi.

## 6. Halaman pelanggan

### 6.1 Dashboard
```
Dashboard                                         [Semua akun v]

[Mulai di sini: 1 Tambah akun  2 Tambah konten  3 Isi report]   (hanya saat kosong)

Status konten
+-------+-------+-------+----------+-------+
| Ide   |Produk.|Review |Terjadwal |Terbit |
|  12   |   8   |   3   |    5     |  21   |
|  24%  |  16%  |   6%  |   10%    |  43%  |
+-------+-------+-------+----------+-------+
[==========|======|==|=====|=================]   bar sebaran

Target                          | Performa            [7][30][90] [Jangkauan v]
 Minggu ini   2/3 [=======---]  |  grafik garis
 Bulan ini   9/12 [======----]  |
                                |
5 konten terbaik                | 5 konten terburuk
 1 Judul ... 8,4%               |  1 Judul ... 0,9%
```
- **Kartu status:** angka 28 px, label dengan titik warna status, persentase di bawahnya. Klik kartu membuka Content Planner terfilter status itu. Bar sebaran memakai warna status dengan jarak antarsegmen 2 px.
- **Target:** untuk satu akun, dua bar (minggu dan bulan) dengan warna akun. Untuk Semua akun, satu baris per akun. Target terpenuhi: ikon centang dan teks `--text`. Akun tanpa target tidak ditampilkan.
- **Grafik performa:** garis, sumbu dan grid tipis, tooltip berisi tanggal dan nilai, selisih dibanding periode sebelumnya di atas grafik ("+12% dari 30 hari lalu"). Tabel alternatif tersedia lewat tombol "Lihat sebagai tabel".
- **Terbaik dan terburuk:** dua kolom (satu kolom di layar sempit). Baris: nomor, judul (terpotong), chip akun, nilai metrik tabular. Kolom terbaik memakai penanda hijau halus, terburuk penanda oranye halus (tanpa merah, agar tidak terasa seperti galat). Klik baris membuka report.
- Blok yang belum punya data memakai keadaan kosong dengan tombol "Isi report pertama".

### 6.2 Content Planner
Tab Tabel dan Papan. Filter: akun (dropdown header), status, pilar, tipe konten, kotak cari.
- **Tabel:** kolom Judul, Akun (chip), Tipe, Status (chip), Tanggal tayang, Pilar, Link (ikon kecil untuk referensi, brief, design yang terisi). Baris 37 px, header 12 px `--text-muted`, hover `--surface-hover`, baris yang sedang dibuka `--surface-active`. Tanggal lewat yang belum Terbit diberi teks `--danger` tipis.
- **Papan:** lima kolom 280 px (Ide, Produksi, Review, Terjadwal, Terbit). Kartu: judul, chip akun, tipe, tanggal. Saat diseret: naik ke tingkat melayang, tempat asal jadi bingkai putus-putus. Penolakan aturan status ditampilkan toast dan kartu kembali.
- **Form konten (slide-over)**, tiga bagian dengan judul bagian 14 px bobot 600:
```
[Judul konten ..................................]   judul 20 px, tanpa garis

Informasi dasar
 Akun            [Kopi Senja Instagram v]
 Platform        Instagram                (otomatis dari akun)
 Tanggal tayang  [08 Des 2026]
 Tipe konten     [Carousel v]
 Content pillar  [Promosi v]
 Status          [Terbit v]

Tautan
 Referensi       [https://...]
 Link brief      [https://...]
 Link design     [https://canva.com/...]   (Canva, Figma, atau Drive)

Copywriting
 Hook / teks cover   [.................]  42/100
 Body copy           [.................]
 Caption             [.................]  218/2200

[Simpan konten]  [Duplikat]                [Hapus]
```
 Penghitung karakter 12 px `--text-muted`. Tautan yang valid menampilkan nama layanan kecil dan ikon buka. Pada konten Terbit muncul tombol **Isi report**.

### 6.3 Calendar
- **Atas:** judul bulan dengan tombol sebelumnya, berikutnya, Hari ini. Di kanan: dropdown akun (default Semua akun), filter status (multi-pilih dengan chip kecil).
- **Ringkasan bulan:** satu baris kartu kecil: "**24 konten** bulan ini sudah bertanggal" + rincian per status (titik warna dan angka). Mengikuti filter.
- **Grid:** 7 kolom, minggu mulai Senin. Sel tinggi minimal 112 px, garis `--border`. Hari ini: angka di lingkaran 22 px berbingkai aksen. Tanggal di luar bulan `--text-faint`. Hover sel kosong menampilkan `+` samar.
- **Chip konten:** tinggi 22 px, warna akun, judul terpotong. Status ditandai bentuk: Ide bergaris putus-putus, Terbit berikon centang dan sedikit redup. Lebih dari 3 konten: "+N lagi" membuka popover daftar hari itu.
- **Panel Belum dijadwalkan:** kolom 240 px di kanan (di bawah pada layar sempit).
- Layar di bawah 768 px: sel hanya menampilkan titik warna, ketuk tanggal membuka daftar hari itu.

### 6.4 Checklist To Do
```
Checklist To Do          [Semua akun v] [Semua status v] [Semua penanggung jawab v]   [Tugas baru]

Berjalan  (3)
 [ ] Susun kalender konten Januari    Kopi Senja IG   05 Des - 14 Des   Berjalan  Rina
 [ ] ...
Belum mulai (2)
Tertunda (1)
Selesai (8)  [Tampilkan]
```
- Dikelompokkan per status dengan jumlah. Grup Selesai tertutup secara default.
- Baris: kotak centang, judul, chip akun (bila ada), rentang tanggal "05 Des – 14 Des", chip status, penanggung jawab (avatar inisial, hanya Pro).
- **Terlambat:** tanggal selesai berwarna `--danger` dan label kecil "Terlambat 2 hari".
- Mencentang memindahkan tugas ke Selesai (dengan Urungkan). Ubah status juga lewat chip yang bisa diklik.
- Form tugas (slide-over): judul, deskripsi, tanggal mulai, tanggal selesai (dengan pemilih tanggal), status, akun, konten terkait, penanggung jawab.

### 6.5 Report
```
Report                          [Semua akun v] [30 hari v]            [Report baru]

Ringkasan: Jangkauan 48.2rb | Interaksi 3.1rb | Engagement rata-rata 6,4% | Konten 14

[ Tren jangkauan dan tayangan ]      [ Interaksi per hari ]
[ Performa per pilar ]               [ Perbandingan akun ] (saat Semua akun)

Tabel report
 Tanggal upload | Judul | Akun | Jangkauan | Interaksi | Engagement | (buka)
```
- **Form report (slide-over):** Tanggal upload, Judul konten (pilihan dari konten Terbit atau ketik bebas), Akun, Pilar, Evaluasi deskriptif (textarea besar dengan teks bantu "Apa yang berhasil? Apa yang perlu diperbaiki?"), lalu kelompok **Data performa** dalam grid 2 kolom (Tayangan, Jangkauan, Views, Suka, Komentar, Bagikan, Simpan, Klik tautan, Tambahan pengikut). Engagement rate tampil otomatis di bawahnya dan diperbarui saat mengetik.
- Grafik: Recharts, tinggi 220 px, tooltip, legenda hanya bila lebih dari satu seri. Tiap grafik punya tombol "Lihat sebagai tabel".

### 6.6 Tim (Pro, Owner)
- Atas: "Tim Anda" dengan penanda kuota "**3 dari 5** anggota terpakai" dan bar tipis.
- Tabel: nama, email, status (Aktif atau Nonaktif), login terakhir, menu "...".
- **Tambah anggota (modal):** nama, email, sandi (dengan tombol tampilkan dan tombol "Buat acak"), teks bantu "Anggota akan diminta mengganti sandi saat masuk pertama kali. Catat sandi ini untuk diberikan kepadanya."
- Saat penuh: tombol Tambah anggota nonaktif dengan pesan di bawahnya "Kuota penuh. Tambah paket anggota (kelipatan 5) lewat admin." dan tombol Hubungi admin.

### 6.7 Pemberitahuan
- **Lonceng:** titik penanda untuk yang belum dibaca. Klik membuka panel 360 px dengan 10 terbaru dan tautan "Lihat semua".
- **Halaman:** daftar dengan ikon jenis (jam untuk paket, megafon untuk pengumuman), judul, ringkasan, waktu relatif. Yang belum dibaca diberi garis kiri aksen. Tombol "Tandai semua dibaca".

### 6.8 Pengaturan
Tab: **Profil**, **Tampilan** (tema), **Akun media sosial**, **Pilar konten**, **Paket** (Owner), **Data** (ekspor). Lebar isi maksimal 720 px.
- Akun media sosial: daftar dengan titik warna, platform, target mingguan dan bulanan, menu ubah dan arsipkan. Modal tambah akun: nama, platform, warna (swatch), target mingguan, target bulanan.
- Paket: kartu info (paket, siklus, masa aktif, pemakaian "2 dari 3 akun", "128 dari 150 konten") dan kontak admin.

### 6.9 Login
Kartu 360 px di tengah, nama aplikasi, dua field, tombol Masuk. Pesan galat tidak membedakan email atau sandi yang salah. Pelanggan tanpa tautan daftar. Teks kecil "Belum punya akun? Hubungi admin."

## 7. Keadaan dan tulisan antarmuka

| Aksi | Tombol | Toast |
|---|---|---|
| Buat atau ubah konten | Simpan konten | Konten disimpan |
| Hapus konten | Hapus konten | Konten dihapus (Urungkan) |
| Tambah akun | Simpan akun | Akun ditambahkan |
| Simpan report | Simpan report | Report disimpan |
| Simpan tugas | Simpan tugas | Tugas disimpan |
| Tambah anggota | Tambah anggota | Anggota ditambahkan |

**Keadaan kosong**
- Content Planner: "Belum ada konten. Klik Konten baru untuk mulai."
- Calendar bulan kosong: "Belum ada konten bulan ini. Klik tanggal untuk menambahkan."
- Dashboard tanpa report: "Belum ada data performa. Isi report pertama untuk melihat grafik."
- Checklist To Do: "Belum ada tugas. Klik Tugas baru untuk mulai."
- Cari tanpa hasil: "Tidak ada hasil untuk 'kopi'. Coba kata lain atau hapus filter."

**Galat dan penolakan**
- Status: "Belum bisa dijadwalkan: isi tanggal tayang dan caption dulu."
- Batas paket: "Paket Starter sampai 3 akun. Hubungi admin untuk upgrade ke Pro."
- Mode baca saja: "Paket Anda sudah berakhir, jadi data tidak bisa diubah. Hubungi admin untuk memperpanjang."
- Tanggal tugas: "Tanggal selesai tidak boleh sebelum tanggal mulai."
- Tautan: "Link tidak valid. Awali dengan https://."
- Jaringan: "Perubahan belum tersimpan. Periksa koneksi lalu coba lagi."

Galat tidak meminta maaf dan selalu memberi arah perbaikan.

## 8. Admin

Admin memakai tampilan yang sudah ada (header dengan "Content Planner Admin", info masuk sebagai, tombol Keluar). Penambahan:

### 8.1 Navigasi
Tab horizontal di bawah header: **Pengguna, Pembayaran, Paket dan harga, Kupon, Ringkasan, Pengumuman, Log aktivitas, Pengaturan.** Tab aktif memakai garis bawah berwarna teks, sama dengan tab di aplikasi pelanggan.

### 8.2 Halaman Pengguna (penyesuaian)
- Kolom: Pengguna (nama dan email), **Paket** (chip Starter atau Pro), **Siklus** (Bulanan atau Tahunan), Masa aktif (titik status dan tanggal, plus sisa hari), Data (akun, konten, anggota), Aksi.
- Aksi per baris: **+1 Bulan**, **+1 Tahun** (membuka dialog pembayaran), **Ubah**, **Masuk sebagai**, menu "..." (Nonaktifkan, Riwayat pembayaran, Hapus). Aksi merusak (Hapus) tidak terlalu dekat dengan aksi sering.
- Status masa aktif: Aktif (hijau), Akan habis (oranye), Masa tenggang (kuning), Habis (merah), Nonaktif (abu).

### 8.3 Dialog Catat pembayaran dan perpanjang
```
Catat pembayaran: Kopi Senja
 Paket           (o) Starter  (o) Pro
 Siklus          (o) Bulanan  (o) Tahunan      Jumlah periode [1]
 Paket anggota   [0] x 5 anggota                (hanya Pro)
 Kupon           [KODE ......] [Terapkan]
 Metode          [Transfer v]   Tanggal bayar [10 Des 2026]
 Catatan         [........................]
 Bukti bayar     [Pilih file]  (opsional)

 Rincian
  Paket Pro tahunan x1            990.000
  Paket anggota 1 x               490.000
  Diskon kupon                   -100.000
  Total                         1.380.000
 Masa aktif baru: 10 Des 2027 -> 10 Des 2028

 [Simpan pembayaran]   [Batal]      [ ] Perpanjang gratis (alasan wajib)
```
Rincian dihitung langsung dari harga di admin. Tanggal masa aktif baru ditampilkan sebelum menyimpan. Perpanjang gratis memunculkan kolom alasan wajib dan mengubah total menjadi 0.

### 8.4 Mode impersonate
- Alasan wajib dan pilihan mode (**Hanya lihat** atau **Bisa ubah**) di modal sebelum masuk.
- Banner merah tetap di paling atas, tidak bisa ditutup: "**Anda masuk sebagai Rina (Kopi Senja)** — Hanya lihat — Alasan: bantu isi report — sisa 27 menit  [Keluar dari mode ini]".
- Tepi aplikasi diberi garis merah 2 px agar selalu terasa berbeda. Aksi sensitif diganti tombol nonaktif dengan tooltip penjelasan.

### 8.5 Ringkasan bisnis
Baris kartu angka: Pelanggan berbayar, Akan habis (30 hari), Sudah habis, Pendapatan bulan ini, Pendapatan bulan lalu, MRR, Churn bulan lalu (tiap kartu punya tooltip penjelas rumusnya). Di bawahnya: grafik pendapatan 12 bulan (batang) dan pelanggan aktif (garis), lalu tabel "Akan habis" dengan tombol Perpanjang, dan rincian per paket dan siklus.

### 8.6 Halaman lain
- **Pembayaran:** tabel (tanggal, pelanggan, paket, siklus, total, metode, status Lunas atau Dibatalkan, pencatat), filter bulan dan metode, aksi Batalkan (dengan alasan).
- **Paket dan harga:** dua kartu paket dengan batas yang bisa diedit, tabel harga per siklus termasuk harga paket anggota. Perubahan memunculkan konfirmasi "Tidak memengaruhi pembayaran lama".
- **Kupon:** tabel dengan kode, jenis, nilai, berlaku, pemakaian "3 dari 10", status. Form tambah kupon di slide-over.
- **Pengumuman:** tabel dengan judul, tingkat, target, periode, jumlah pembaca. Form: judul, isi, tingkat, target, periode tampil.
- **Log aktivitas:** tabel waktu, pelaku, pelanggan, kejadian, keterangan. Baris impersonate diberi chip merah kecil. Filter pelanggan, jenis, tanggal.
- **Pengaturan:** field angka dan teks dengan teks bantu yang menjelaskan efeknya (hari pemberitahuan, masa tenggang, kontak admin).

## 9. Responsif

| Lebar | Perilaku |
|---|---|
| 1280 px ke atas | Tata letak penuh |
| 1024 sampai 1279 px | Sidebar tetap, slide-over 440 px |
| 768 sampai 1023 px | Sidebar jadi drawer, slide-over 70% lebar, grafik bertumpuk satu kolom |
| Di bawah 768 px | Slide-over layar penuh, tabel digulir horizontal dalam wadahnya, Papan menggulir horizontal dengan kolom 85% lebar, Calendar tampil titik per konten, kartu Dashboard bertumpuk |

Area sentuh minimal 40 px di layar sentuh.

## 10. Aksesibilitas
- Kontras teks 4.5:1 dan komponen 3:1 di **kedua tema**.
- Fokus terlihat di semua kontrol. Urutan Tab mengikuti urutan baca.
- Informasi tidak hanya lewat warna: status selalu berlabel, status Calendar punya bentuk, tugas terlambat punya teks.
- Seret dan lepas (Papan, Calendar, urutan) punya padanan keyboard dengan pengumuman berbahasa Indonesia.
- Grafik punya tabel alternatif. Ikon tanpa teks punya `aria-label`.
- Modal dan slide-over menjebak fokus dan bisa ditutup dengan Esc.
- Hormati `prefers-reduced-motion`.

## 11. Struktur komponen di kode
```
resources/js/
  styles/tokens.css            token gelap dan terang
  components/ui/               Button, Input, Select, Dropdown, Tabs, Segmented,
                               Modal, SlideOver, Toast, Chip, ProgressBar, EmptyState,
                               Tooltip, Banner
  components/domain/           AccountChip, StatusChip, PillarChip, ContentCard,
                               AccountFilter, ThemeSwitch, MetricChart
  layouts/                     AppLayout.tsx, AdminLayout.tsx
  features/<fitur>/            pages, components, hooks, types
```
Halaman `/dev/style` (hanya lokal) menampilkan semua token dan komponen di **kedua tema** dalam semua keadaan, sebagai acuan tinjauan.

## 12. Daftar periksa tinjauan desain
- [ ] Seluruh layar benar di tema gelap **dan** terang, termasuk input, dropdown, date picker, grafik, scrollbar, autofill, halaman login, dan banner.
- [ ] Pergantian tema tidak berkedip saat halaman dimuat.
- [ ] Aksen hanya di tombol utama, fokus, penanda hari ini, seleksi.
- [ ] Warna akun konsisten di semua halaman.
- [ ] Semua kombinasi chip lolos kontras di kedua tema.
- [ ] Tidak ada huruf kapital semua atau label hiasan.
- [ ] Setiap istilah teknis punya penjelasan, setiap keadaan kosong punya arah.
- [ ] Nama aksi sama di tombol, toast, dan pesan galat.
- [ ] Layar 1440, 1024, 768, dan 390 px sudah dicek.
- [ ] Semua aksi seret punya padanan keyboard.
