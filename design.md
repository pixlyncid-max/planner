# Design — Content Planner

Sistem desain untuk `prd.md` (draf 3). Gaya: **minimalis × glassmorphism × pixel art**, tema hijau mint. Berlaku untuk web dan Android (PWA). Mendukung tema gelap dan terang.

Acuan visual: gambar desain "Web Dashboard", "Android App", dan "Login Page (Web dan Android)". Simpan ketiganya di `docs/mockups/` agar bisa dilihat asisten coding.

| | |
|---|---|
| Gaya | Permukaan kaca tembus pandang, latar hijau tua dengan grid halus, ilustrasi dan ikon status pixel art, maskot kucing pixel |
| Tema | Gelap, terang, ikuti sistem. Efek visual Penuh atau Hemat |
| Huruf | Satu keluarga grotesk geometris (Space Grotesk atau yang paling mirip dengan desain). Pixel art **bukan** untuk teks |
| Ikon UI | `lucide-react` garis tipis. Ikon status dan ilustrasi memakai pixel art |
| Grafik | Recharts |

---

## 1. Arah desain

**Tiga lapisan, masing-masing punya tugas:**
1. **Minimalis** untuk struktur: sedikit elemen, banyak ruang, satu tujuan per halaman.
2. **Glassmorphism** untuk kedalaman: kartu dan panel utama berupa kaca hijau tembus pandang dengan garis tepi bercahaya tipis.
3. **Pixel art** untuk karakter: ikon status, ikon peringkat, logo, dan maskot kucing pada keadaan kosong dan login. Hanya di tempat-tempat itu, supaya tidak ramai.

**Aksen mint** `#3ee58f` dipakai untuk tombol utama, fokus, pilihan aktif (bingkai bercahaya), dan indikator progres. Selebihnya hijau-hitam netral.

**Warna akun** tetap menjadi penanda identitas akun (chip, bar target, titik) di semua halaman.

**Mudah dipahami orang awam:** menu sedikit dan dikelompokkan, istilah sehari-hari, penjelasan singkat untuk istilah teknis (tooltip), keadaan kosong yang memberi arah (dengan maskot), pesan galat yang menyebut cara memperbaiki.

**Yang dihindari:** efek kaca di semua tempat (hanya permukaan tingkat atas), cahaya neon berlebihan, pixel art untuk teks, huruf kapital semua di dalam aplikasi, animasi masuk dekoratif.

## 2. Tema dan token

### 2.1 Mekanisme
- `data-theme="dark|light"` pada `<html>`, `data-effects="full|lite"` untuk efek visual.
- Pilihan disimpan di `users.theme_preference` dan `users.effects_preference`. Server menulis atribut. Untuk `system`, skrip kecil di `<head>` menyetel tema dari `prefers-color-scheme` sebelum cat pertama.
- `color-scheme: dark` atau `light` mengikuti tema. Komponen tidak boleh memakai hex langsung, hanya token.
```html
<script>
  (function () {
    var d = document.documentElement;
    var pref = d.dataset.themePref || 'system';
    var dark = matchMedia('(prefers-color-scheme: dark)').matches;
    d.dataset.theme = pref === 'system' ? (dark ? 'dark' : 'light') : pref;
    if (matchMedia('(prefers-reduced-transparency: reduce)').matches) d.dataset.effects = 'lite';
  })();
</script>
```

### 2.2 Token warna

| Token | Gelap | Terang | Dipakai untuk |
|---|---|---|---|
| `--bg` | `#07140f` | `#eef7f2` | latar halaman |
| `--glow-a` | `rgba(46,230,140,.10)` | `rgba(30,170,100,.12)` | cahaya radial kiri atas |
| `--glow-b` | `rgba(46,230,140,.07)` | `rgba(30,170,100,.08)` | cahaya radial kanan bawah |
| `--grid-line` | `rgba(120,255,190,.05)` | `rgba(10,90,50,.05)` | garis grid latar |
| `--glass` | `rgba(18,38,30,.55)` | `rgba(255,255,255,.62)` | kartu dan panel kaca |
| `--glass-strong` | `rgba(22,46,36,.78)` | `rgba(255,255,255,.82)` | sidebar, modal, slide-over |
| `--glass-border` | `rgba(120,255,190,.14)` | `rgba(15,120,70,.16)` | garis tepi kaca |
| `--glass-highlight` | `rgba(255,255,255,.06)` | `rgba(255,255,255,.7)` | kilau tepi atas |
| `--surface` | `#0f2219` | `#ffffff` | pengganti solid (input, mode Hemat) |
| `--surface-hover` | `#153024` | `#e6f3ec` | hover |
| `--surface-active` | `#1b3b2c` | `#d6eadf` | item aktif |
| `--border` | `rgba(120,255,190,.14)` | `rgba(15,120,70,.16)` | garis |
| `--border-strong` | `rgba(120,255,190,.30)` | `rgba(15,120,70,.32)` | garis tegas |
| `--text` | `#e8f5ee` | `#0d2418` | teks utama |
| `--text-muted` | `#93b5a3` | `#4b6b5b` | teks sekunder |
| `--text-faint` | `#648474` | `#7f9a8c` | placeholder, nonaktif |
| `--accent` | `#3ee58f` | `#0b7d43` | tombol utama, fokus, pilihan aktif |
| `--accent-text` | `#04210f` | `#ffffff` | teks di atas aksen |
| `--accent-glow` | `rgba(62,229,143,.35)` | `rgba(11,125,67,.25)` | cahaya pilihan aktif |
| `--danger` | `#ff6b6b` | `#c9372f` | bahaya dan galat |
| `--scrim` | `rgba(2,10,6,.62)` | `rgba(8,30,18,.38)` | lapisan di belakang modal |
| `--shadow-glass` | `0 8px 32px rgba(0,0,0,.35)` | `0 8px 32px rgba(10,70,40,.12)` | bayangan kaca |
| `--chip-mix` / `--chip-mix-pct` | `white` / `28%` | `black` / `34%` | pencampur teks chip |

```css
:root[data-theme="dark"]  { color-scheme: dark;  --bg:#07140f; /* token lain kolom Gelap */ }
:root[data-theme="light"] { color-scheme: light; --bg:#eef7f2; /* token lain kolom Terang */ }
```

### 2.3 Latar halaman
```css
body {
  background:
    radial-gradient(900px 500px at 8% -10%, var(--glow-a), transparent 60%),
    radial-gradient(700px 500px at 100% 100%, var(--glow-b), transparent 60%),
    var(--bg);
}
body::before {            /* grid halus */
  content: ""; position: fixed; inset: 0; pointer-events: none;
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(ellipse at center, #000 30%, transparent 80%);
}
```

### 2.4 Warna status
Titik, ikon, dan garis memakai warna dasar. Teks chip memakai `fg`.

| Status konten | Dasar | `fg` gelap | `fg` terang |
|---|---|---|---|
| Ide | `#f5c542` | `#f8d36e` | `#8a6a00` |
| Produksi | `#ff9f43` | `#ffb46a` | `#b45a00` |
| Review | `#4cc9f0` | `#7bd8f5` | `#0a6f95` |
| Terjadwal | `#b794f6` | `#cbb0f8` | `#6b3fc9` |
| Terbit | `#ff7a59` | `#ff9a80` | `#c4432a` |

| Status tugas | Titik |
|---|---|
| Belum mulai | `#93b5a3` |
| Berjalan | `#4cc9f0` |
| Tertunda | `#ff9f43` |
| Selesai | `--accent` |
| Terlambat (penanda tambahan) | `--danger` |

> Warna status sengaja berbeda dari aksen mint agar status tidak tertukar dengan "terpilih". Terbit memakai koral (warna roket pada ikon). Bila ingin Terbit hijau, ganti satu token tanpa mengubah komponen.

### 2.5 Warna akun, pilar, grafik
**Akun dan pilar:** 8 preset (oranye `#e8883a`, ungu `#9b6ee8`, biru `#4a86f0`, hijau `#3fa56a`, merah muda `#e56ba0`, teal `#2fb5a8`, kuning `#d9b13b`, merah `#e5605a`), dipilih lewat swatch.

**Rumus chip** (akun, pilar, status):
```css
.chip {
  background: color-mix(in srgb, var(--c) 16%, transparent);
  color: color-mix(in srgb, var(--c) calc(100% - var(--chip-mix-pct)), var(--chip-mix));
}
```

**Grafik:** seri utama `--accent`; seri tambahan `#4cc9f0`, `#ff9f43`, `#b794f6`, `#f5c542`, `#ff7a59` (di tema terang dipakai varian lebih gelap). Per akun memakai warna akun. Grid grafik `--border`, sumbu `--text-muted`.

> Semua angka kontras perkiraan. Uji seluruh kombinasi chip, teks di atas kaca, dan tombol di kedua tema dengan alat pengecek kontras (target 4.5:1 untuk teks kecil). Teks di atas kaca diukur terhadap kondisi terburuk (latar paling terang di balik kaca).

## 3. Efek kaca dan cahaya

### 3.1 Resep kaca
```css
.glass {
  background: var(--glass);
  backdrop-filter: blur(16px) saturate(120%);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 var(--glass-highlight), var(--shadow-glass);
  border-radius: var(--r-lg);
}
.glass--strong { background: var(--glass-strong); }
```

**Aturan pemakaian**
1. Kaca hanya untuk permukaan tingkat atas: sidebar, kartu utama, modal, slide-over, bilah bawah Android.
2. **Tidak** untuk baris tabel, chip, input, atau elemen kecil di dalam kaca. Elemen di dalam kaca memakai `--surface` transparan atau garis saja.
3. Maksimal dua lapis kaca bertumpuk (misal slide-over di atas halaman). Tidak ada kaca di dalam kaca.
4. Teks di atas kaca harus tetap lolos kontras.

### 3.2 Pilihan aktif (bingkai bercahaya)
Dipakai untuk menu aktif di sidebar, kartu status terpilih, dan kartu yang difokuskan.
```css
.is-selected {
  border: 1.5px solid var(--accent);
  box-shadow: 0 0 0 1px var(--accent), 0 0 18px var(--accent-glow);
}
```

### 3.3 Mode Hemat dan aksesibilitas
```css
:root[data-effects="lite"] .glass,
:root[data-effects="lite"] .glass--strong {
  backdrop-filter: none;
  background: var(--surface);
  box-shadow: none;
}
:root[data-effects="lite"] .is-selected { box-shadow: 0 0 0 1px var(--accent); }
:root[data-effects="lite"] .mascot--animated { animation: none; }
@media (prefers-reduced-transparency: reduce) { /* sama dengan mode Hemat */ }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 1ms !important; } }
```
Mode Hemat disarankan otomatis di perangkat yang lambat (bila terdeteksi) dan bisa diubah di Pengaturan, Tampilan.

## 4. Pixel art

### 4.1 Aturan
- Grid piksel asli **32×32** untuk ikon dan **64×64** untuk maskot dan ilustrasi keadaan kosong. Ditampilkan hanya pada kelipatan bilangan bulat (32, 64, 96 px untuk ikon; 128, 192 px untuk maskot) agar tidak buram.
- `image-rendering: pixelated` pada PNG, `shape-rendering: crispEdges` pada SVG.
- Palet terbatas (maksimal 16 warna per sprite) dengan garis tepi gelap 1 piksel. Sama untuk kedua tema.
- Ikon pixel art tidak dipakai untuk navigasi dan tombol (itu tugas ikon garis `lucide`).
- Semua sprite dipanggil lewat dua komponen: `<PixelIcon name="..." size={32} />` dan `<Mascot pose="..." />`. Mengganti gambar cukup mengganti berkas.
- Animasi maskot (jika ada) hanya 2 bingkai dengan `steps()`, lambat (sekitar 600 ms), dimatikan pada mode Hemat dan `prefers-reduced-motion`.

### 4.2 Daftar aset (disiapkan desainer, disimpan di `public/pixel/`)
| Berkas | Dipakai di |
|---|---|
| `logo-calendar` | logo aplikasi (sidebar, login, favicon, ikon PWA) |
| `status-idea` (bohlam) | kartu status Ide |
| `status-production` (pensil dan penggaris) | kartu Produksi |
| `status-review` (kaca pembesar) | kartu Review |
| `status-scheduled` (kalender dan jam) | kartu Terjadwal |
| `status-published` (roket) | kartu Terbit, tombol "Masuk Sekarang" |
| `rank-best` (piala) | Peringkat: 5 konten terbaik |
| `rank-worst` (segitiga peringatan) | Peringkat: 5 konten terburuk |
| `mascot-chart` | keadaan kosong Performa |
| `mascot-wave` (mengintip dari sisi kartu) | Login dan Daftar |
| `mascot-sleepy` | keadaan kosong daftar (konten, tugas, template) |
| `mascot-search` | pencarian tanpa hasil |
| `mascot-celebrate` | target tercapai, daftar berhasil |
| `mascot-oops` | galat dan halaman tidak ditemukan |
| `sparkle`, `dot-green` | hiasan kecil di login |
| `icon-mail`, `icon-lock`, `icon-ticket` | ikon pixel di kolom login dan kode redeem |

**Sebelum aset jadi:** pakai placeholder (ikon `lucide` berwarna status dan kotak abu untuk maskot) lewat komponen yang sama. Jangan menggambar pixel art sendiri di kode.

## 5. Tipografi, jarak, radius, gerak

| Peran | Ukuran / tinggi baris | Bobot |
|---|---|---|
| Judul halaman | 28 / 34 | 600 |
| Judul kartu | 15 / 22 | 600 |
| Isi | 14 / 22 | 400 |
| Tabel dan kontrol | 13 / 20 | 400 / 500 |
| Label kecil, chip | 12 / 16 | 500 |
| Angka besar kartu status | 28 / 32 | 600 |

Angka memakai `tabular-nums`. Semua teks sentence case. **Jarak** kelipatan 4 px. **Radius:** chip 6 px, tombol dan input 8 px, kartu 12 px, panel dan modal 16 px (lebih bulat dari draf lama, mengikuti desain). **Gerak:** 120 ms (cepat), 180 ms (biasa), kurva `cubic-bezier(.2,.7,.2,1)`, hanya sebagai jawaban atas aksi.

## 6. Kerangka web

```
+--------------------+---------------------------------------------------------+
| [kalender] Content |  Dashboard                    [Semua akun v] [lonceng] [D v]
|   Planner          |  -------------------------------------------------------|
|                    |                                                         |
| Utama              |                                                         |
|  Dashboard         |            isi halaman                                  |
|  Content Planner   |                                                         |
|  Calendar          |                                                         |
|  Checklist To Do   |                                                         |
|  Report            |                                                         |
| Kelola             |                                                         |
|  Akun media sosial |                                                         |
|  Pilar konten      |                                                         |
|  Template checklist|                                                         |
| Lainnya            |                                                         |
|  Tim               |                                                         |
|  Pengaturan        |                                                         |
|  [Paket Pro ...]   |                                                         |
+--------------------+---------------------------------------------------------+
```
- **Sidebar** lebar 232 px, kaca kuat, di dalam bingkai kaca halaman. Logo pixel dan nama di atas. Judul kelompok (Utama, Kelola, Lainnya) 12 px `--text-muted`. Menu aktif: bingkai mint bercahaya (bagian 3.2), ikon `lucide` 16 px di kiri.
- **Header:** judul halaman di kiri. Di kanan: dropdown akun (default "Semua akun"), lonceng, avatar dengan inisial dan panah (menu: tema, efek visual, Pengaturan, Keluar). Dropdown akun tampil pada halaman yang relevan dan pilihannya dipertahankan lewat `?akun=`.
- **Kotak paket** (bawah sidebar, hanya Owner): nama paket, tanggal berakhir, sisa hari. Berubah menjadi peringatan 7 hari terakhir.
- **Banner** (paket akan habis, mode baca saja, pengumuman penting, impersonate) tampil di atas header, lebar penuh, bergaya kaca dengan ikon pixel kecil.
- Padding isi 32 px. Di bawah 1024 px sidebar menjadi drawer.

## 7. Masuk dan Daftar

Tidak ada Google, Apple, atau login sosial apa pun.

### 7.1 Masuk (web dan Android)
```
              [kalender] Content Planner
          +-----------------------------------+
          |      Masuk ke Akun Anda           |
          | Kelola konten media sosial Anda   |
          |        dalam satu tempat          |
          | [mail] Email atau Username        |
          | [lock] Kata Sandi          [Lihat]|
          |                 Lupa kata sandi?  |
          | [x] Ingat saya                    |
          | [roket] Masuk Sekarang            |
          |                                   |
          | Belum punya akun? Buat akun       |
          +-----------------------------------+
   [kucing mengintip dari sisi kiri kartu]
```
- Kartu kaca kuat, lebar 400 sampai 420 px (web), di tengah. Latar halaman dengan grid dan cahaya. Hiasan kecil (sparkle, titik hijau) di sekitar kartu, statis.
- Fokus pada kolom: bingkai mint bercahaya. Tombol utama mint penuh lebar, teks `--accent-text`.
- **"Belum punya akun? Buat akun"** sebagai tautan mint di bawah kartu, menuju Daftar.
- Android: logo lebih besar di atas, "Selamat Datang Kembali!", kartu penuh lebar dengan margin, tombol "Masuk". Maskot tidak tampil (hemat ruang).
- Galat: satu pesan di atas tombol ("Email, username, atau kata sandi salah."), kartu bergetar halus 1 kali (dimatikan pada reduced motion).

### 7.2 Daftar dengan kode redeem
Dua langkah dalam kartu yang sama, dengan indikator langkah kecil ("Langkah 1 dari 2").

**Langkah 1: Kode redeem**
```
          +-----------------------------------+
          |        Buat Akun Baru             |
          | Masukkan kode redeem dari admin   |
          | [tiket] CP-____-____-____         |
          | [ Cek kode ]                      |
          | Belum punya kode? Hubungi admin   |
          | Sudah punya akun? Masuk           |
          +-----------------------------------+
```
- Kolom kode: huruf monospasi lebar, otomatis huruf besar dan terformat `CP-XXXX-XXXX-XXXX` saat mengetik atau menempel (spasi dan tanda hubung berlebih dibuang).
- Setelah **Cek kode** valid: kolom berubah menjadi chip hijau "Kode valid: Paket Pro, Bulanan, 1 bulan" dengan tombol "Ganti kode", dan kartu menampilkan langkah 2 dengan transisi halus.
- Tidak valid: pesan merah seragam di bawah kolom, "Kode tidak valid atau sudah dipakai. Hubungi admin bila Anda yakin kode ini benar." Tombol "Hubungi admin" membuka WhatsApp admin (nomor dari pengaturan).
- Terlalu banyak percobaan: kolom dinonaktifkan dengan hitung mundur ("Coba lagi dalam 8 menit").
- Pendaftaran ditutup: seluruh kartu diganti pesan "Pendaftaran sedang ditutup. Hubungi admin."

**Langkah 2: Data akun**
Kolom (satu kolom ke bawah): Nama lengkap, Nama usaha atau brand (opsional), Username, Email, Kata sandi (dengan tombol Lihat dan indikator kekuatan), Konfirmasi kata sandi, kotak centang "Saya setuju dengan Syarat Layanan dan Kebijakan Privasi", tombol **Buat Akun**. Galat muncul di bawah kolomnya (misal "Username sudah dipakai"). Username dicek ketersediaannya saat berhenti mengetik.

**Berhasil:** layar singkat dengan maskot `mascot-celebrate` dan "Akun siap. Selamat datang!" lalu masuk otomatis ke Dashboard.

### 7.3 Lupa kata sandi
Kartu yang sama: satu kolom (email atau username), tombol "Kirim tautan reset". Pesan netral: "Jika akun ditemukan, tautan reset sudah dikirim ke email terdaftar." Halaman reset: dua kolom sandi baru.

## 8. Komponen dasar

| Komponen | Spesifikasi |
|---|---|
| **Tombol primary** | latar `--accent`, teks `--accent-text`, tinggi 36 px (44 px di Android), radius 8 px, cahaya halus saat hover (hilang di mode Hemat) |
| **Secondary** | latar `--glass` tipis atau `--surface`, garis `--border`, teks `--text` |
| **Ghost** | transparan, teks `--text-muted`, hover `--surface-hover` |
| **Danger** | teks `--danger`, hover latar merah 14% |
| **Input** | latar `--surface` transparan 60%, garis `--border`, radius 8 px, tinggi 36 px. Fokus: bingkai mint bercahaya. Label di atas, teks bantu 12 px di bawah |
| **Chip** | tinggi 22 px, radius 6 px, rumus chip. Akun: nama + platform kecil. Status: titik + label |
| **Dropdown** | tombol 36 px dengan panah, panel kaca kuat, maksimal 8 baris lalu digulir, baris terpilih bercentang |
| **Segmented** | 2 sampai 4 opsi pendek (7, 30, 90), opsi aktif latar `--surface-active` dan teks `--accent` |
| **Tab** | teks 14 px, aktif `--text` dengan garis bawah mint 2 px |
| **ProgressBar** | tinggi 6 px, trek `--border`, isi mint (atau warna akun), radius penuh |
| **Kartu** | `.glass`, padding 20 px, judul 15 px, radius 12 px |
| **Modal dan slide-over** | `.glass--strong` di atas `--scrim`. Slide-over 480 px dari kanan. Menutup dengan Esc dan klik latar. Fokus terjebak lalu dikembalikan |
| **Toast** | kanan bawah (web) atau atas bilah bawah (Android), kaca kuat, 4 detik, galat tidak hilang sendiri, aksi **Urungkan** untuk penghapusan |
| **Tooltip** | ikon tanda tanya 14 px, panel kecil 12 px |
| **Banner** | kaca, ikon pixel kecil, tombol tutup, variasi info, peringatan, bahaya |
| **EmptyState** | maskot 128 px, satu kalimat, satu tombol |

## 9. Halaman pelanggan

### 9.1 Dashboard (mengikuti desain)
```
Dashboard                                      [Semua akun v] [lonceng] [D v]

Status konten
[bohlam]     [pensil]       [lup]       [kalender]    [roket]
 o Ide        o Produksi     o Review    o Terjadwal   o Terbit
 0            1 (terpilih)   0           0             0
 0%           100%           0%          0%            0%

+ Target posting ----------------+   + Performa --- [7][30][90] [Jangkauan v] +
| Konsultan Borneo (Instagram)   |   |                                         |
|  - Mingguan   0/3  [=-------]  |   |     [kucing dengan papan grafik]        |
|  - Bulanan    0/12 [==------]  |   |  Belum ada data performa.               |
+--------------------------------+   |  Isi report pertama untuk melihat grafik|
                                     |        [ Isi report pertama ]           |
Peringkat konten            [Engagement rate v]
+ [piala] 5 konten terbaik -----+   + [peringatan] 5 konten terburuk ---------+
| (keadaan kosong + tombol)     |   | (keadaan kosong + tombol)               |
```
- **Kartu status:** lima kartu sama lebar, ikon pixel 32 px di kanan atas, titik status dan label di kiri atas, angka 28 px, persentase 12 px `--text-muted`. Kartu terpilih: bingkai mint bercahaya. Klik membuka Content Planner terfilter status.
- **Target posting:** satu kartu, satu blok per akun dengan nama "Nama (Platform)" lalu dua baris Mingguan dan Bulanan (label, `terhitung/target` tabular di kanan, bar mint). Target tercapai: ikon centang dan angka `--text`, ditambah `mascot-celebrate` kecil sekali saja bila baru tercapai. Akun tanpa target tidak tampil.
- **Performa:** judul di kiri. Di kanan: segmented 7/30/90 dan dropdown metrik (Jangkauan, Tayangan, Interaksi, Engagement rate). Grafik garis mint dengan area gradasi lembut, tooltip, selisih periode di atas grafik. Tombol "Lihat sebagai tabel". Keadaan kosong: `mascot-chart` + tombol "Isi report pertama".
- **Peringkat konten:** judul bagian dengan dropdown metrik di kanan. Dua kartu berdampingan: terbaik (ikon piala) dan terburuk (ikon peringatan). Baris: nomor, judul terpotong, chip akun, nilai tabular. Terbaik berpenanda mint halus, terburuk oranye halus (bukan merah agar tidak terasa seperti galat sistem). Keadaan kosong dengan tombol "Isi report pertama".
- Pelanggan baru: kartu "Mulai di sini" (tambah akun, tambah konten, isi report) di atas Status konten.

### 9.2 Content Planner
Tab Tabel dan Papan. Filter: akun (dropdown header), status, pilar, tipe, kotak cari.
- **Tabel:** kartu kaca berisi tabel. Baris 40 px, header 12 px `--text-muted`, hover `--surface-hover`, baris terbuka `--surface-active`. Kolom: Judul, Akun (chip), Tipe, Status (chip), Tanggal tayang, Pilar, Link (ikon kecil referensi, brief, design yang terisi). Tanggal lewat yang belum Terbit berteks `--danger` tipis.
- **Papan:** lima kolom 280 px. Header kolom: ikon pixel status 24 px, nama, jumlah. Kartu konten kaca tipis: judul, chip akun, tipe, tanggal. Saat diseret: terangkat dengan cahaya mint, tempat asal berbingkai putus-putus.
- **Form konten (slide-over):** tiga bagian dengan judul 14 px bobot 600.
```
[Judul konten ..................................]

Informasi dasar
 Akun            [Kopi Senja (Instagram) v]
 Platform        Instagram              (otomatis dari akun)
 Tanggal tayang  [08 Des 2026]
 Tipe konten     [Carousel v]
 Content pillar  [Promosi v]
 Status          [Terbit v]
Tautan
 Referensi       [https://...]
 Link brief      [https://...]
 Link design     [https://canva.com/...]   (Canva, Figma, atau Drive)
Copywriting
 Hook / teks cover   [.............]  42/100
 Body copy           [.............]
 Caption             [.............]  218/2200
[Simpan konten] [Buat checklist produksi] [Duplikat]            [Hapus]
```
Konten Terbit juga menampilkan tombol **Isi report**.

### 9.3 Calendar
- **Atas:** judul bulan dengan tombol sebelumnya, berikutnya, Hari ini. Di kanan: dropdown akun (default Semua akun) dan filter status multi-pilih (chip kecil dengan titik status).
- **Ringkasan bulan:** "**24 konten** bulan ini sudah bertanggal" dengan rincian per status (ikon pixel kecil 16 px + angka). Mengikuti filter.
- **Grid:** kartu kaca besar, 7 kolom, minggu mulai Senin, sel minimal 112 px, garis `--border`. Hari ini: lingkaran 22 px berbingkai mint. Hover sel kosong: `+` samar.
- **Chip konten:** 22 px, warna akun. Ide bergaris putus-putus, Terbit berikon centang. Lebih dari 3 konten: "+N lagi" membuka popover.
- Panel "Belum dijadwalkan" di kanan (di bawah pada layar sempit).

### 9.4 Checklist To Do
```
Checklist To Do   [Semua akun v][Semua status v][Penanggung jawab v]  [Dari template][Tugas baru]

Berjalan (3)
 [ ] Susun kalender konten Januari   Kopi Senja IG   05 Des - 14 Des   [Berjalan]  RN
Belum mulai (2)
Tertunda (1)
Selesai (8) [Tampilkan]
```
Daftar dikelompokkan per status dengan jumlah, grup Selesai tertutup. Baris: kotak centang, judul, chip akun, rentang tanggal, chip status (bisa diklik), penanggung jawab (hanya Pro). Terlambat: tanggal `--danger` dan label "Terlambat 2 hari". Form tugas (slide-over): judul, deskripsi, tanggal mulai dan selesai, status, akun, konten terkait, penanggung jawab.

**Dari template (modal 3 langkah):** (1) pilih template, (2) pilih konten atau isi tanggal acuan, (3) pratinjau daftar tugas dengan tanggal masing-masing yang bisa disesuaikan sebelum **Buat tugas**. Tugas yang tanggalnya sudah lewat diberi penanda kuning.

### 9.5 Report
Ringkasan angka (kartu kecil), empat grafik (tren jangkauan dan tayangan, interaksi per hari, performa per pilar, perbandingan akun), tabel report dengan filter akun dan periode. Form report (slide-over): tanggal upload, judul (pilih dari konten Terbit atau ketik), akun, pilar, evaluasi deskriptif (textarea besar dengan teks bantu), grid data performa 2 kolom, engagement rate otomatis di bawahnya. Setiap grafik punya "Lihat sebagai tabel".

### 9.6 Akun media sosial, Pilar konten, Template checklist
Tiga halaman kelola dengan pola sama: judul, tombol tambah di kanan, daftar kartu atau tabel di dalam kaca, menu "..." (Ubah, Arsipkan).
- **Akun media sosial:** kartu per akun dengan ikon platform, titik warna, target mingguan dan bulanan, progres saat ini. Modal tambah: nama, platform, warna (swatch), target mingguan, target bulanan.
- **Pilar konten:** daftar dengan titik warna, nama, jumlah konten.
- **Template checklist:** daftar template (nama, tipe saran, jumlah langkah). Editor template (slide-over): nama, deskripsi, tipe, lalu daftar langkah yang bisa diseret dengan kolom judul, **Mulai (H-)**, **Selesai (H-)**. Teks bantu: "H-6 artinya 6 hari sebelum tanggal tayang."

### 9.7 Tim, Pemberitahuan, Pengaturan
- **Tim (Pro, Owner):** penanda kuota "3 dari 5 anggota terpakai" dengan bar, tabel anggota, modal tambah anggota (nama, email, sandi dengan tombol "Buat acak" dan teks bantu agar sandi dicatat). Kuota penuh: tombol nonaktif, pesan, dan tombol Hubungi admin.
- **Pemberitahuan:** lonceng dengan titik penanda, panel kaca 10 terbaru, halaman daftar lengkap. Ikon pixel kecil menurut jenis (jam untuk paket, megafon untuk pengumuman).
- **Pengaturan:** tab Profil, Tampilan (Tema: Ikuti sistem, Terang, Gelap; Efek visual: Penuh, Hemat; pratinjau kecil tiap pilihan), Paket (Owner), Data (ekspor). Lebar isi maksimal 720 px.

## 10. Android (PWA, layar di bawah 768 px)

```
+--------------------------------+
| [logo] Dashboard  [Semua akun v][lonceng] |  bilah atas 56 px
| Status konten                  |
| [Ide][Produksi][Review][Terja..>   kartu bisa digeser horizontal
| Target posting                 |
| Performa                       |
| Peringkat konten               |
| [5 konten terbaik|5 terburuk]  |  segmented, bukan dua kolom
|                          (+)   |  tombol mengambang mint 56 px
| [home][kal][cek][konten][gear] |  bilah bawah kaca 64 px
+--------------------------------+
```
- **Bilah bawah:** 5 menu, ikon `lucide` 22 px, menu aktif berlatar pil kaca mint. Menu: Dashboard, Calendar, Checklist To Do, Content Planner, Pengaturan. Tinggi mengikuti safe area (poni dan bar gestur).
- **Tombol "+" mengambang:** mint, cahaya halus, di kanan bawah di atas bilah. Ketuk membuka lembar bawah (bottom sheet) berisi Konten baru, Report baru, Tugas baru.
- **Halaman Pengaturan di Android** memuat bagian "Lainnya": Report, Akun media sosial, Pilar konten, Template checklist, Tim.
- **Form** (konten, tugas, report) menjadi lembar penuh layar dengan tombol simpan menempel di bawah.
- **Tabel menjadi daftar kartu:** Content Planner menampilkan kartu per konten (judul, chip akun, status, tanggal). Papan menggulir horizontal dengan kolom 85% lebar dan berhenti per kolom.
- **Calendar:** sel menampilkan titik warna per konten. Ketuk tanggal membuka daftar hari itu di bawah kalender.
- **Area sentuh** minimal 44 px. Teks isi minimal 14 px.
- **PWA:** ikon (dari `logo-calendar`), warna tema `--bg`, mode `standalone`, halaman offline berisi maskot dan "Tidak ada koneksi. Coba lagi". Tombol "Pasang aplikasi" muncul di Pengaturan bila browser mendukung.

## 11. Admin

Admin otomatis memakai token warna dan komponen baru, **tanpa maskot dan dengan efek Hemat** (lebih datar, cepat, dan nyaman untuk bekerja lama). Layout header yang ada ("Content Planner Admin", info masuk sebagai, Keluar) dipertahankan.

### 11.1 Navigasi
Tab di bawah header: **Pengguna, Token, Pembayaran, Paket dan harga, Kupon, Ringkasan, Pengumuman, Log aktivitas, Pengaturan.** Tab aktif memakai garis bawah mint.

### 11.2 Pengguna (penyesuaian)
Kolom: Pengguna (nama, email, username), **Paket** (chip Starter atau Pro), **Siklus** (Bulanan atau Tahunan), Masa aktif (titik status, tanggal, sisa hari), Data (akun, konten, anggota), Aksi. Aksi: **+1 Bulan**, **+1 Tahun** (membuka dialog pembayaran), **Ubah**, **Masuk sebagai**, menu "..." (Nonaktifkan, Riwayat pembayaran, Hapus). Tombol Tambah pengguna tetap ada (jalur manual).

### 11.3 Token
```
Token pendaftaran     [Cari kode atau label]  [Semua status v]    [Buat token]

[Tersedia 24] [Terpakai 31] [Kedaluwarsa 2] [Dicabut 1]

Kode               Paket        Label        Berlaku s.d.  Status     Dipakai oleh
CP-7K2M-9QXF-4T8H  Pro Bulanan  Budi (WA)    31 Des 2026   Tersedia   -            [Salin][Salin pesan][...]
CP-3NQD-8WJA-2VRC  Starter Thn  Rina         -             Terpakai   Rina (rina@..) 10 Des
```
- **Buat token (modal):** Paket, Siklus, Jumlah periode, Paket anggota tambahan (Pro), Jumlah token (1 sampai 100), Label, Berlaku sampai (opsional), kotak "Catat pembayaran" yang memperluas kolom: kupon, nominal otomatis, metode, tanggal bayar.
- Setelah dibuat: daftar kode yang dihasilkan dengan tombol **Salin semua**, **Salin pesan**, dan **Unduh CSV**.
- Status berupa chip: Tersedia (mint), Terpakai (abu dengan ikon centang), Kedaluwarsa (kuning), Dicabut (merah). Kode terpakai tampil dicoret halus.
- Cabut: dialog dengan alasan wajib (dan pilihan membatalkan pembayaran terkait).

### 11.4 Dialog Catat pembayaran dan perpanjang
```
Catat pembayaran: Kopi Senja
 Paket           (o) Starter  (o) Pro
 Siklus          (o) Bulanan  (o) Tahunan      Jumlah periode [1]
 Paket anggota   [0] x 5 anggota                (hanya Pro)
 Kupon           [KODE ......] [Terapkan]
 Metode          [Transfer v]   Tanggal bayar [10 Des 2026]
 Catatan         [........................]   Bukti bayar [Pilih file]
 Rincian
  Paket Pro tahunan x1            990.000
  Paket anggota 1 x               490.000
  Diskon kupon                   -100.000
  Total                         1.380.000
 Masa aktif baru: 10 Des 2027 -> 10 Des 2028
 [Simpan pembayaran]  [Batal]        [ ] Perpanjang gratis (alasan wajib)
```

### 11.5 Mode impersonate
Alasan wajib dan mode (Hanya lihat atau Bisa ubah) di modal. Banner merah tetap di paling atas, tidak bisa ditutup: "**Anda masuk sebagai Rina (Kopi Senja)** - Hanya lihat - Alasan - sisa waktu [Keluar dari mode ini]". Garis merah 2 px di tepi aplikasi. Aksi sensitif menjadi tombol nonaktif dengan tooltip.

### 11.6 Halaman lain
**Pembayaran** (tabel, filter, Batalkan). **Paket dan harga** (kartu paket dengan batas yang bisa diedit, tabel harga). **Kupon** (tabel, form slide-over). **Ringkasan** (kartu angka dengan tooltip rumus, grafik pendapatan 12 bulan, tabel Akan habis, rincian paket, kartu token). **Pengumuman** (tabel, form). **Log aktivitas** (tabel, filter, chip merah untuk impersonate). **Pengaturan** (field dengan teks bantu: hari pemberitahuan, masa tenggang, kontak admin, buka atau tutup pendaftaran, batas percobaan kode).

## 12. Tulisan antarmuka

| Aksi | Tombol | Toast |
|---|---|---|
| Buat atau ubah konten | Simpan konten | Konten disimpan |
| Hapus konten | Hapus konten | Konten dihapus (Urungkan) |
| Tambah akun | Simpan akun | Akun ditambahkan |
| Simpan report | Simpan report | Report disimpan |
| Simpan tugas | Simpan tugas | Tugas disimpan |
| Buat tugas dari template | Buat tugas | 6 tugas dibuat |
| Tambah anggota | Tambah anggota | Anggota ditambahkan |
| Buat token | Buat token | 10 token dibuat |
| Daftar | Buat Akun | (masuk ke Dashboard) |

**Keadaan kosong (dengan maskot):** Content Planner "Belum ada konten. Klik Konten baru untuk mulai." Calendar "Belum ada konten bulan ini. Klik tanggal untuk menambahkan." Performa "Belum ada data performa. Isi report pertama untuk melihat grafik." Peringkat "Belum ada data performa. Isi report pertama untuk melihat peringkat." To Do "Belum ada tugas. Klik Tugas baru atau pakai template." Cari "Tidak ada hasil untuk 'kopi'. Coba kata lain atau hapus filter."

**Galat dan penolakan:** "Belum bisa dijadwalkan: isi tanggal tayang dan caption dulu." "Paket Starter sampai 3 akun. Hubungi admin untuk upgrade ke Pro." "Paket Anda sudah berakhir, jadi data tidak bisa diubah. Hubungi admin untuk memperpanjang." "Tanggal selesai tidak boleh sebelum tanggal mulai." "Link tidak valid. Awali dengan https://." "Kode tidak valid atau sudah dipakai. Hubungi admin bila Anda yakin kode ini benar." "Username sudah dipakai." "Perubahan belum tersimpan. Periksa koneksi lalu coba lagi."

Galat tidak meminta maaf dan selalu memberi arah perbaikan.

## 13. Responsif

| Lebar | Perilaku |
|---|---|
| 1280 px ke atas | Tata letak penuh |
| 1024 sampai 1279 px | Sidebar tetap, slide-over 440 px |
| 768 sampai 1023 px | Sidebar jadi drawer, grafik bertumpuk satu kolom |
| Di bawah 768 px | Tata letak Android (bagian 10) |

## 14. Aksesibilitas
- Kontras teks 4.5:1 di kedua tema dan di atas kaca (diukur pada kondisi terburuk).
- Fokus terlihat (bingkai mint) di semua kontrol. Urutan Tab mengikuti urutan baca.
- Informasi tidak hanya lewat warna: status berlabel dan berikon, status Calendar punya bentuk, tugas terlambat punya teks.
- Seret dan lepas punya padanan keyboard dengan pengumuman bahasa Indonesia.
- Grafik punya tabel alternatif. Ikon tanpa teks dan sprite pixel punya `aria-label` atau `alt` (dekoratif diberi `alt=""`).
- Modal dan slide-over menjebak fokus, bisa ditutup dengan Esc.
- Hormati `prefers-reduced-motion` dan `prefers-reduced-transparency`.

## 15. Struktur komponen di kode
```
resources/js/
  styles/tokens.css            token gelap dan terang, resep kaca, latar grid
  styles/effects.css           aturan mode Hemat
  components/ui/               Button, Input, Select, Dropdown, Tabs, Segmented, Modal,
                               SlideOver, BottomSheet, Toast, Chip, ProgressBar, EmptyState,
                               Tooltip, Banner, GlassCard
  components/pixel/            PixelIcon.tsx, Mascot.tsx (membaca public/pixel/*)
  components/domain/           AccountChip, StatusChip, PillarChip, StatusCard, ContentCard,
                               AccountFilter, ThemeSwitch, EffectsSwitch, MetricChart
  layouts/                     AppLayout.tsx (web), MobileLayout.tsx (bilah atas, bilah bawah, FAB),
                               AuthLayout.tsx (login, daftar), AdminLayout.tsx
  features/<fitur>/            pages, components, hooks, types
public/pixel/                  aset pixel art
```
Halaman `/dev/style` (hanya lokal) menampilkan semua token, komponen, dan sprite di **kedua tema dan kedua mode efek**.

## 16. Daftar periksa tinjauan desain
- [ ] Gaya sesuai gambar desain: latar hijau dengan grid, kaca, bingkai mint pada pilihan aktif.
- [ ] Kaca hanya di permukaan tingkat atas. Tidak ada kaca di dalam kaca.
- [ ] Mode Hemat menghilangkan blur, cahaya, dan animasi, dan tampilan tetap rapi.
- [ ] Tema terang punya kualitas setara tema gelap (bukan sekadar membalik warna).
- [ ] Login tanpa Google atau Apple. Tautan "Buat akun" dan alur kode redeem lengkap, termasuk keadaan galat, terkunci, dan ditutup.
- [ ] Pixel art hanya di tempat yang ditentukan, kelipatan bilangan bulat, tajam di semua layar.
- [ ] Semua kombinasi chip dan teks di atas kaca lolos kontras di kedua tema.
- [ ] Tata letak Android: bilah bawah 5 menu, tombol "+" dengan lembar aksi cepat, kartu status bisa digeser, tabel menjadi kartu.
- [ ] Semua istilah teknis punya penjelasan, semua keadaan kosong punya arah.
- [ ] Nama aksi sama di tombol, toast, dan pesan galat.
- [ ] Layar 1440, 1024, 768, dan 390 px sudah dicek, begitu juga PWA terpasang.
