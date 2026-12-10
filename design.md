# Design — Content Planner

Sistem desain untuk Content Planner. Dokumen ini merinci `prd.md` bagian 7. Bila ada perbedaan, perbarui keduanya agar sama.

| | |
|---|---|
| Tema | Dark theme saja. Tanpa light mode, tanpa toggle |
| Karakter | Alat kerja yang tenang dan padat informasi, bukan situs promosi |
| Prioritas layar | Desktop dulu (1440 px), tetap nyaman di 390 px |
| Ikon | `lucide-react`, 16 px, garis 1.5 |

---

## 1. Arah desain

Antarmuka harus terasa seperti Notion yang gelap dan hangat: permukaan netral, garis tipis, teks rapat, dan hampir tanpa hiasan. Warna hanya muncul bila membawa arti.

**Satu hal yang paling diingat: warna akun.** Setiap akun punya satu warna, dan warna itu mengikuti kontennya ke mana pun: titik di sidebar, chip di Tabel, chip di Kalender, dan bar target mingguan. Pengguna tidak perlu membaca nama akun untuk tahu konten itu milik siapa. Semua hal lain sengaja dibuat diam.

**Aturan pemakaian warna**
1. Warna akun: identitas akun (chip, titik, bar target).
2. Warna status: tahap konten (chip status, titik di kolom Papan, ringkasan sidebar).
3. Aksen biru: hanya tombol utama, cincin fokus, penanda hari ini, dan teks terpilih. Tidak dipakai untuk hiasan.
4. Selain itu semuanya netral.

**Yang sengaja dihindari**
- Huruf kapital semua dan label kecil hiasan di atas judul.
- Gradien dan efek cahaya sebagai latar.
- Semua elemen berkartu dengan radius dan bayangan yang sama.
- Animasi masuk dekoratif di tiap bagian.
- Panah `→` di setiap tombol dan teks meta yang disambung titik tengah.

## 2. Token

Semua token adalah CSS variables di `:root`, lalu dipetakan ke Tailwind (`theme.extend.colors` pada v3, atau `@theme` pada v4). Komponen tidak boleh memakai nilai hex langsung.

### 2.1 Warna dasar
```css
:root {
  color-scheme: dark;

  --bg:            #1f1f1e;  /* latar utama */
  --sidebar:       #191918;  /* latar sidebar */
  --surface:       #262625;  /* kartu, panel, input */
  --surface-hover: #2d2d2c;
  --surface-active:#343433;
  --border:        #323231;
  --border-strong: #454543;

  --text:          #ececea;
  --text-muted:    #8f8f8c;
  --text-faint:    #6b6b69;  /* hanya untuk placeholder dan teks nonaktif */

  --accent:        #6f9bff;
  --accent-text:   #0f1a33;
  --danger:        #e5605a;
  --success:       #3fa56a;

  --scrim:         rgba(0, 0, 0, 0.55);
}
```

### 2.2 Warna status
Titik dan garis memakai warna dasar. Teks chip memakai varian terang (`fg`) supaya kontrasnya cukup di atas latar gelap.

| Status | Dasar | Teks (fg) |
|---|---|---|
| Ide | `#8c8c88` | `#a3a39f` |
| Produksi | `#e8883a` | `#f0a05c` |
| Review | `#9b6ee8` | `#b79af0` |
| Terjadwal | `#4a86f0` | `#7aa5f5` |
| Terbit | `#3fa56a` | `#5fc088` |

```css
:root {
  --status-idea: #8c8c88;       --status-idea-fg: #a3a39f;
  --status-production: #e8883a; --status-production-fg: #f0a05c;
  --status-review: #9b6ee8;     --status-review-fg: #b79af0;
  --status-scheduled: #4a86f0;  --status-scheduled-fg: #7aa5f5;
  --status-published: #3fa56a;  --status-published-fg: #5fc088;
}
```

### 2.3 Palet warna akun dan pilar
Delapan preset, dipilih lewat swatch. Pengguna tidak memasukkan hex bebas, supaya semua warna terjamin terbaca di latar gelap.

| Nama | Hex |
|---|---|
| Oranye | `#e8883a` |
| Ungu | `#9b6ee8` |
| Biru | `#4a86f0` |
| Hijau | `#3fa56a` |
| Merah muda | `#e56ba0` |
| Teal | `#2fb5a8` |
| Kuning | `#d9b13b` |
| Merah | `#e5605a` |

**Rumus chip** (berlaku untuk chip akun, pilar, dan status):
```css
.chip {
  --c: var(--chip-color);
  background: color-mix(in srgb, var(--c) 14%, transparent);
  color: color-mix(in srgb, var(--c) 72%, white);
}
```
Bila memakai warna status, pakai token `*-fg` untuk teks sebagai pengganti rumus di atas.

> Angka kontras di dokumen ini perkiraan. Verifikasi semua kombinasi chip di atas `--bg` dan `--surface` dengan alat pengecek kontras sebelum rilis (target minimal 4.5:1 untuk teks 12 sampai 13 px).

### 2.4 Tipografi
Satu keluarga huruf: **Space Grotesk** (400, 500, 600). Dimuat lokal. Fallback: `system-ui, sans-serif`.

| Peran | Ukuran / tinggi baris | Bobot | Catatan |
|---|---|---|---|
| Judul halaman | 28 / 34 | 600 | letter-spacing -0.01em |
| Judul panel | 20 / 28 | 600 | judul konten di slide-over |
| Sub-judul | 16 / 24 | 500 | |
| Isi | 14 / 22 | 400 | |
| Tabel dan kontrol | 13 / 20 | 400 / 500 | |
| Label kecil dan chip | 12 / 16 | 500 | |
| Judul bagian sidebar | 12 / 16 | 400 | warna `--text-muted`, sentence case |

Aturan:
- Angka di tabel, hitungan, dan target memakai `font-variant-numeric: tabular-nums`.
- Panjang baris teks bacaan (caption, catatan) maksimal sekitar 70 karakter.
- Sentence case di semua tempat. Tidak ada huruf kapital semua.

### 2.5 Jarak, radius, elevasi
**Jarak** memakai kelipatan 4 px: 4, 8, 12, 16, 20, 24, 32, 40.

**Radius berjenjang** (tidak satu radius untuk semua):

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--r-xs` | 4 px | chip, badge, chip kalender |
| `--r-sm` | 6 px | tombol, input, item sidebar, tab |
| `--r-md` | 8 px | kartu Papan, dropdown, toast |
| `--r-lg` | 12 px | slide-over (sudut kiri), modal |

**Elevasi.** Di tema gelap bayangan hampir tak terlihat, jadi hierarki dibangun dari lapisan permukaan dan garis:
- Dasar: `--bg`
- Terangkat satu tingkat: `--surface` + `1px solid --border`
- Melayang (dropdown, kartu diseret, toast): `--surface-hover` + `--border-strong` + `box-shadow: 0 8px 24px rgba(0,0,0,.45)`
- Overlay: `--scrim` di belakang modal dan slide-over

### 2.6 Gerak
```css
:root {
  --dur-fast: 120ms;
  --dur: 180ms;
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 1ms !important; transition-duration: 1ms !important; }
}
```
Gerak hanya sebagai jawaban atas aksi pengguna: slide-over masuk dan keluar, kartu terangkat saat diseret, toast muncul, centang checklist. Tidak ada animasi saat halaman dimuat. Pada mode kurangi gerak, slide-over cukup memudar.

### 2.7 Lain-lain
```css
::selection { background: color-mix(in srgb, var(--accent) 30%, transparent); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
* { scrollbar-width: thin; scrollbar-color: var(--border-strong) transparent; }
```

## 3. Tata letak aplikasi

```
+-------------------+-----------------------------------------------------+
| Content Planner   |  Semua konten                 [Cari konten] [Konten baru]
|                   |  Tabel   Papan   Kalender                           |
| o Semua akun   7  |  -------------------------------------------------  |
|                   |                                                     |
| Akun            + |   area tampilan aktif                               |
| o Kopi Senja    3 |                                                     |
| o Kopi Senja    2 |                                                     |
| o Studio Rina   2 |                                                     |
|                   |                                                     |
| Target minggu ini |                                                     |
|  Kopi Senja  2/3  |                                                     |
|  ====----         |                                                     |
|                   |                                                     |
| Ringkasan         |                                                     |
|  o Ide         2  |                                                     |
|  ...              |                                                     |
| Data              |                                                     |
|  Cadangkan        |                                                     |
+-------------------+-----------------------------------------------------+
```

| Elemen | Ukuran |
|---|---|
| Sidebar | lebar 236 px, scroll sendiri, latar `--sidebar`, garis kanan `--border` |
| Padding area utama | 32 px horizontal, 28 px atas |
| Header halaman | judul kiri, kotak cari (lebar 180 px) dan tombol utama kanan, tinggi kontrol 32 px |
| Tab tampilan | di bawah judul, garis bawah penuh `--border` |
| Slide-over | lebar 480 px (440 px di bawah 1280 px) |

Bagian sidebar dari atas ke bawah: nama aplikasi, "Semua akun", daftar akun, target minggu ini, ringkasan status, data. Judul bagian memakai teks 12 px `--text-muted`.

## 4. Komponen

### 4.1 Tombol
| Varian | Latar | Teks | Dipakai untuk |
|---|---|---|---|
| Primary | `--accent` | `--accent-text` | satu aksi utama per layar ("Konten baru", "Simpan konten") |
| Secondary | `--surface` + border | `--text` | aksi lain |
| Ghost | transparan, hover `--surface-hover` | `--text-muted` jadi `--text` saat hover | aksi ringan, ikon |
| Danger | transparan, teks `--danger`, hover latar merah 12% | | hapus |

Tinggi 32 px, padding horizontal 12 px, radius `--r-sm`, teks 13 px bobot 500. Nonaktif: opasitas 45%, kursor `not-allowed`. Tombol yang memproses menampilkan spinner kecil dan tetap menjaga lebarnya.

### 4.2 Input, textarea, select
Latar `--surface`, garis `--border`, radius `--r-sm`, tinggi 32 px (textarea minimal 3 baris), teks 13 px, placeholder `--text-faint`. Hover: garis `--border-strong`. Fokus: cincin aksen 2 px. Galat: garis `--danger` dan pesan 12 px `--danger` di bawah field yang menjelaskan cara memperbaiki.

Kotak cari: sama dengan input, ikon kaca pembesar 14 px di kiri, tombol hapus (x) muncul saat ada isi.

### 4.3 Chip
Tinggi 20 px, padding 0 8 px, radius `--r-xs`, teks 12 px bobot 500.
- **Chip akun**: rumus chip (bagian 2.3) dengan nama akun, lalu nama platform lebih kecil (11 px, opasitas 70%) seperti prototipe.
- **Chip status**: titik 6 px berwarna dasar, lalu label berwarna `fg`, latar tint 14%.
- **Chip pilar**: sama dengan chip akun tanpa nama platform.

### 4.4 Tab tampilan
Teks 14 px. Tidak aktif `--text-muted`, aktif `--text` dengan garis bawah 2 px `--text`. Garis bawah memakai warna teks, bukan aksen, supaya aksen tetap hanya untuk aksi. Hover memunculkan `--text`. Tinggi area klik 36 px.

### 4.5 Item sidebar
Tinggi 32 px, radius `--r-sm`, padding 0 8 px. Hover `--surface-hover`. Aktif `--surface-active` dengan teks `--text`. Jumlah di kanan 12 px `--text-muted` tabular. Menu `...` muncul saat hover atau fokus (tetap bisa dijangkau keyboard).
- Baris akun: titik 8 px warna akun, nama 13 px bobot 500, platform 11 px `--text-muted`, jumlah.
- Baris ringkasan status: titik status, label, jumlah. Klik memfilter, klik lagi melepas. Saat aktif, tampilkan penanda filter yang jelas.

### 4.6 Target mingguan
Satu blok per akun yang punya target.
```
Kopi Senja  Instagram                 2/3
[=====================-----------]
```
- Nama 13 px bobot 500, platform 11 px `--text-muted`, hitungan tabular di kanan.
- Bar tinggi 3 px, radius 2 px. Trek `--border`, isi warna akun.
- Target tercapai: ikon centang 12 px menggantikan garis miring, teks hitungan jadi `--text`, isi bar tetap warna akun. Tidak ada konfeti atau animasi.

### 4.7 Tabel
- Header: teks 12 px `--text-muted`, garis bawah `--border`, melekat saat digulir. Kolom yang bisa diurutkan menampilkan ikon panah kecil saat hover dan saat aktif.
- Baris: tinggi 37 px, teks 13 px, garis bawah 1 px `--border`. Hover latar `--surface-hover`, kursor pointer. Baris yang sedang dibuka di slide-over diberi latar `--surface-active`.
- Lebar kolom (1440 px): Judul fleksibel (min 260), Akun 200, Format 100, Status 110, Tanggal tayang 150, Pilar 110, Checklist 90, Aset 70.
- Tanggal "08 Des 2026". Tanggal lampau yang belum Terbit diberi teks `--danger` tipis sebagai peringatan halus. Tanggal kosong "—" dengan `--text-faint`.
- Checklist `3/5` tabular. Lengkap: teks `--status-published-fg`.
- Aset: ikon tautan 14 px dengan tooltip domain.
- Di bawah 1024 px tabel digulir horizontal di dalam wadahnya.

### 4.8 Kartu Papan
```
+------------------------------+
| Menu baru bulan ini          |
| [Kopi Senja Instagram]       |
| Carousel          08 Des     |
| ================--- 3/5      |
+------------------------------+
```
- Latar `--surface`, garis `--border`, radius `--r-md`, padding 12 px, jarak antar kartu 8 px.
- Judul 13 px bobot 500, maksimal 2 baris. Chip akun di bawahnya. Baris bawah: format kiri, tanggal kanan (12 px `--text-muted`).
- Bar checklist 3 px, warna `--text-muted`, berubah `--success` saat lengkap. Sembunyi bila belum ada item.
- Hover: garis `--border-strong`.
- **Kolom:** lebar 280 px, jarak antar kolom 12 px. Header: titik status, nama 13 px bobot 500, jumlah `--text-muted`, tombol `+` untuk menambah konten dengan status kolom itu. Papan digulir horizontal bila tidak muat.
- **Saat diseret:** kartu naik ke tingkat "melayang" (bayangan, garis `--border-strong`), sedikit miring tidak dipakai. Tempat asalnya menjadi bingkai putus-putus `--border`. Kolom tujuan yang valid menampilkan latar `--surface` 50% dan garis putus-putus. Kolom tujuan yang melanggar aturan status tidak ditolak saat melayang, hanya dijelaskan lewat toast setelah dilepas.

### 4.9 Kalender
- Grid 7 kolom, garis 1 px `--border`, minggu mulai Senin, header hari singkat (Sen, Sel, Rab, ...), sentence case.
- Sel: tinggi minimal 112 px, padding 6 px. Angka tanggal 12 px di kiri atas. Tanggal di luar bulan aktif `--text-faint`.
- **Hari ini:** angka tanggal berada di lingkaran 22 px dengan garis `--accent`.
- Hover pada sel kosong: latar `--surface-hover` dan ikon `+` samar di kanan atas, kursor pointer (menandai sel bisa diklik).
- **Chip konten:** tinggi 22 px, radius `--r-xs`, rumus chip warna akun, teks 12 px terpotong elipsis. Status ditandai lewat bentuk, bukan warna tambahan:
  - Ide: garis putus-putus 1 px warna akun.
  - Produksi, Review, Terjadwal: chip penuh.
  - Terbit: ikon centang 11 px di kiri dan teks sedikit lebih redup.
- Lebih dari 3 konten di satu sel: tampilkan 3 lalu "+N lagi" (12 px `--text-muted`) yang membuka popover daftar hari itu.
- Panel "Belum dijadwalkan": kolom 240 px di kanan (atau bagian bawah di layar sempit), berisi chip yang bisa diseret ke sel.
- Seret chip: gaya melayang seperti kartu Papan. Sel tujuan menyala dengan garis `--border-strong`.

### 4.10 Slide-over konten
```
+------------------------------------------+
| [x]                                      |
| Menu baru bulan ini                      |   judul 20/28, bisa diedit langsung
|                                          |
| Akun          [Kopi Senja Instagram  v]  |
| Format        [Carousel              v]  |
| Status        [Terbit                v]  |
| Tanggal tayang [08 Des 2026           ]  |
| Pilar         [Promosi               v]  |
| Link aset     [https://...            ]  |
|                                          |
| Checklist                         3/5    |
| [x] Tentukan alur slide                  |
| [ ] Desain slide                         |
| + Tambah item                            |
|                                          |
| Caption                                  |
| [.....................................]  |
| Catatan produksi                         |
| [.....................................]  |
|                                          |
| [Simpan konten]  [Duplikat]    [Hapus]   |
+------------------------------------------+
```
- Latar `--surface`, garis kiri `--border`, radius kiri `--r-lg`, di atas scrim `--scrim`. Menutup dengan Esc, klik scrim, dan tombol tutup.
- Properti disusun sebagai baris label dan nilai ala Notion: label 13 px `--text-muted` lebar 120 px, nilai di kanan. Input di sini tampil tanpa garis sampai di-hover atau difokuskan, supaya panel terasa seperti dokumen, bukan formulir.
- Judul adalah field teks tanpa garis, ukuran 20 px. Placeholder "Judul konten".
- Footer menempel di bawah dengan garis atas `--border`: "Simpan konten" (primary), "Duplikat" (secondary), "Hapus konten" (danger, rata kanan).
- Bila ada perubahan belum tersimpan dan panel ditutup, tampilkan konfirmasi singkat.
- Animasi masuk: geser dari kanan 180 ms, scrim memudar.

### 4.11 Modal (tambah dan ubah akun)
Lebar 400 px, radius `--r-lg`, latar `--surface`, padding 24 px. Isi: nama, platform (dropdown dengan ikon), warna (baris swatch 24 px, terpilih diberi cincin dan centang), target mingguan (stepper angka 0 sampai 30). Tombol: "Simpan akun" primary, "Batal" ghost.

### 4.12 Toast
Muncul di kanan bawah, lebar maksimal 360 px, `--surface-hover`, garis `--border-strong`, radius `--r-md`. Tertutup sendiri setelah 4 detik, berhenti saat di-hover. Galat: garis kiri 3 px `--danger` dan tidak tertutup sendiri sampai ditutup. Pembaruan dibaca pembaca layar lewat `role="status"` (galat memakai `role="alert"`).

### 4.13 Keadaan kosong
Teks di tengah area, satu kalimat penjelas, satu tombol aksi. Tanpa ilustrasi.

## 5. Per halaman

**Login.** Latar `--bg`, kartu 360 px di tengah vertikal, nama aplikasi 20 px bobot 600, dua field, tombol "Masuk" primary penuh lebar. Pesan galat login di bawah field, tidak membedakan email salah atau sandi salah.

**Konten (Tabel, Papan, Kalender).** Sesuai bagian 3 dan 4. Judul halaman mengikuti filter: "Semua konten" atau nama akun. Saat filter status atau pilar aktif, tampilkan chip filter di bawah tab dengan tombol hapus.

**Pilar.** Satu baris per pilar: titik warna, nama, bar proporsi (tinggi 6 px, warna pilar), jumlah dan persen tabular di kanan, rincian status di bawah sebagai deret chip kecil. Baris total terpisah garis atas. Pilar kosong tetap tampil dengan 0 dan teks redup.

**Pengaturan.** Tiga bagian bertumpuk: Pilar, Template checklist (dikelompokkan per format dengan tab format), Data (ekspor, impor, cadangan). Lebar isi maksimal 720 px.

## 6. Tulisan antarmuka

Prinsip: bahasa sehari-hari, kata kerja aktif, sentence case, satu aksi satu nama di seluruh alur.

| Aksi | Tombol | Toast |
|---|---|---|
| Buat atau ubah konten | Simpan konten | Konten disimpan |
| Hapus konten | Hapus konten | Konten dihapus |
| Duplikat konten | Duplikat | Konten diduplikat |
| Tambah akun | Simpan akun | Akun ditambahkan |
| Arsipkan akun | Arsipkan akun | Akun diarsipkan |
| Ekspor | Unduh JSON / Unduh CSV | (unduhan dimulai) |
| Impor | Impor data | Data diimpor |

**Keadaan kosong**
- Tabel/Papan tanpa konten: "Belum ada konten di akun ini. Klik Konten baru untuk mulai."
- Kalender bulan tanpa konten: "Belum ada konten bulan ini. Klik tanggal untuk menambahkan."
- Cari tanpa hasil: "Tidak ada konten yang cocok dengan 'kopi'. Coba kata lain atau hapus filter."
- Panel belum dijadwalkan kosong: "Semua konten sudah punya tanggal."

**Galat**
- Status ditolak: "Belum bisa masuk Review: 2 item checklist belum selesai."
- Terjadwal ditolak: "Belum bisa dijadwalkan: isi tanggal tayang dan caption dulu."
- URL aset salah: "Link tidak valid. Awali dengan https://."
- Impor gagal: "File tidak bisa diimpor: versi skema tidak dikenali. Data Anda tidak berubah."
- Galat jaringan: "Perubahan belum tersimpan. Periksa koneksi lalu coba lagi."

Galat tidak meminta maaf dan selalu menyebut cara memperbaikinya.

## 7. Responsif

| Lebar | Perilaku |
|---|---|
| 1280 px ke atas | Tata letak penuh, slide-over 480 px |
| 1024 sampai 1279 px | Sidebar tetap, slide-over 440 px, kolom Pilar dan Checklist di Tabel disembunyikan |
| 768 sampai 1023 px | Sidebar menjadi drawer (tombol menu di header), slide-over menutupi 70% lebar |
| Di bawah 768 px | Slide-over penuh layar. Tabel digulir horizontal dalam wadahnya. Papan menggulir horizontal dengan kolom 85% lebar dan berhenti di tiap kolom (snap). Kalender menampilkan titik warna per konten, ketuk tanggal membuka daftar hari itu |

Area sentuh minimal 40 px di layar sentuh.

## 8. Aksesibilitas

- Kontras teks minimal 4.5:1, komponen antarmuka 3:1.
- Fokus terlihat di semua kontrol (cincin aksen), urutan Tab mengikuti urutan baca.
- Informasi tidak hanya lewat warna: status selalu disertai label, status di Kalender disertai bentuk (putus-putus, centang).
- Papan dan Kalender bisa dioperasikan dengan keyboard (angkat, pindah, jatuhkan) dengan pengumuman berbahasa Indonesia.
- Slide-over dan modal menjebak fokus saat terbuka, mengembalikan fokus ke pemicunya saat tertutup, dan bisa ditutup dengan Esc.
- Respek `prefers-reduced-motion`.
- Semua ikon tanpa teks memiliki `aria-label`.

## 9. Struktur komponen di kode

```
resources/js/
  styles/tokens.css           semua CSS variables di atas
  Components/ui/              Button, Input, Select, Textarea, Modal, SlideOver,
                              Chip, ProgressBar, Toast, Tabs, EmptyState, IconButton
  Components/domain/          AccountChip, StatusChip, PillarChip, FormatLabel,
                              ContentCard, WeeklyTargetRow, ChecklistList
  Pages/Planner/              Index (memilih tampilan), TableView, BoardView, CalendarView
  Pages/Pillars/              Index
  Pages/Settings/             Index
  Layouts/AppLayout.tsx       sidebar + header + slot
```
Halaman `/dev/style` (hanya lokal) menampilkan semua token dan komponen dalam semua keadaan (normal, hover, fokus, nonaktif, galat) sebagai acuan tinjauan visual.

## 10. Daftar periksa tinjauan desain

- [ ] Seluruh layar gelap, termasuk input, dropdown, date picker, scrollbar, autofill, dan halaman login.
- [ ] Aksen biru hanya tampil di tombol utama, fokus, penanda hari ini, dan seleksi teks.
- [ ] Warna akun konsisten di sidebar, Tabel, Kalender, dan bar target.
- [ ] Tidak ada huruf kapital semua dan tidak ada label hiasan.
- [ ] Radius berjenjang: chip, kontrol, kartu, dan panel berbeda.
- [ ] Tidak ada animasi yang tidak dipicu aksi pengguna.
- [ ] Semua kombinasi chip lolos uji kontras.
- [ ] Nama aksi sama di tombol, toast, dan pesan galat.
- [ ] Layar 1440, 1024, 768, dan 390 px sudah dicek.
- [ ] Semua aksi seret punya padanan keyboard.
