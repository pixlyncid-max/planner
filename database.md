# Database — Content Planner

Desain basis data untuk `prd.md` (draf 3). Target: **MySQL 8 atau MariaDB 10.4+ (XAMPP)**. Implementasi lewat migration Laravel. Dokumen ini adalah acuan struktur, bukan pengganti migration.

## 1. Konvensi

| Hal | Aturan |
|---|---|
| Engine, charset | InnoDB, `utf8mb4`, `utf8mb4_unicode_ci` |
| Nama | tabel jamak snake_case, kolom snake_case, Inggris |
| Kunci | `id` BIGINT UNSIGNED auto increment |
| Uang | **Rupiah bulat** disimpan `BIGINT UNSIGNED` (tanpa desimal, tanpa float) |
| Tanggal tayang, masa aktif | tipe `DATE` (tanpa zona waktu, supaya tidak bergeser) |
| Waktu kejadian | `DATETIME` / `timestamps` dalam zona waktu aplikasi |
| Enum | disimpan sebagai `VARCHAR` dan divalidasi oleh PHP backed enum (mudah diubah tanpa migrasi). Nilai di bagian 5 |
| JSON | hanya untuk data tambahan yang tidak di-query (`properties` di log). Di MariaDB tipe JSON adalah alias teks, jadi jangan bergantung pada fungsi JSON |
| Hapus | Hapus lunak (`deleted_at`) hanya pada `workspaces`, `users`, `contents`. Akun dan pilar memakai `archived_at` |
| Foreign key | selalu aktif. Aksi hapus ditulis eksplisit di tiap tabel |

## 2. Aturan tenant (isolasi data)

1. Setiap tabel milik pelanggan (bagian 3.B) punya `workspace_id BIGINT UNSIGNED NOT NULL` dengan foreign key ke `workspaces`.
2. `workspace_id` selalu menjadi **kolom pertama** pada indeks gabungan.
3. Di aplikasi: global scope Eloquent otomatis menambahkan `WHERE workspace_id = ?`, dan `workspace_id` diisi otomatis saat membuat data. Controller tidak pernah menerima `workspace_id` dari input pengguna.
4. **Penguatan di database (disarankan):** agar relasi antar tabel tidak bisa menyeberang workspace, gunakan foreign key gabungan.
   ```sql
   -- accounts: kunci unik pendukung
   ALTER TABLE accounts ADD UNIQUE KEY uq_accounts_ws_id (workspace_id, id);

   -- contents: akun harus berada di workspace yang sama
   ALTER TABLE contents
     ADD CONSTRAINT fk_contents_account_ws
     FOREIGN KEY (workspace_id, account_id)
     REFERENCES accounts (workspace_id, id);
   ```
   Pola yang sama berlaku untuk `pillar_id`, `content_id`, dan `assigned_to` (via tabel masing-masing).
5. Pengujian otomatis wajib membuktikan isolasi (lihat PRD bagian 7).

## 3. Daftar tabel

### A. Tingkat platform (dikelola admin)

| Tabel | Fungsi |
|---|---|
| `plans` | Paket (Starter, Pro) dan batasnya |
| `plan_prices` | Harga per paket per siklus, termasuk harga paket anggota |
| `workspaces` | Satu pelanggan = satu workspace |
| `users` | Admin, owner, member |
| `subscription_periods` | Riwayat masa aktif (sumber kebenaran akses dan churn) |
| `payments` | Pembayaran manual yang dicatat admin |
| `coupons`, `coupon_redemptions` | Kupon dan pemakaiannya |
| `registration_tokens` | Kode redeem pendaftaran (sekali pakai) |
| `announcements`, `announcement_reads` | Pengumuman dan status baca |
| `impersonation_logs` | Jejak audit "masuk sebagai pengguna" |
| `activity_logs` | Log kejadian penting |
| `app_settings` | Pengaturan sistem (key-value) |
| `notifications` | Tabel bawaan Laravel untuk pemberitahuan |

### B. Tingkat pelanggan (semua ber-`workspace_id`)

| Tabel | Fungsi |
|---|---|
| `accounts` | Akun media sosial |
| `pillars` | Pilar konten |
| `contents` | Konten yang direncanakan |
| `tasks` | Checklist To Do |
| `reports` | Data performa konten |
| `checklist_templates` | Template checklist (kumpulan langkah) |
| `checklist_template_items` | Langkah di dalam template, dengan hari relatif |

Tabel bawaan Laravel (`sessions`, `jobs`, `failed_jobs`, `cache`, `password_reset_tokens`) tidak diuraikan di sini.

## 4. ERD

```mermaid
erDiagram
    plans ||--o{ plan_prices : "punya harga"
    plans ||--o{ workspaces : "dipakai"
    workspaces ||--o{ users : "anggota"
    workspaces ||--o{ subscription_periods : "riwayat"
    workspaces ||--o{ payments : "membayar"
    payments ||--o| subscription_periods : "menghasilkan"
    coupons ||--o{ coupon_redemptions : "dipakai"
    payments ||--o{ coupon_redemptions : "memakai"
    announcements ||--o{ announcement_reads : "dibaca"
    users ||--o{ announcement_reads : "membaca"
    users ||--o{ impersonation_logs : "admin / target"
    workspaces ||--o{ activity_logs : "kejadian"

    workspaces ||--o{ accounts : "memiliki"
    workspaces ||--o{ pillars : "memiliki"
    workspaces ||--o{ contents : "memiliki"
    workspaces ||--o{ tasks : "memiliki"
    workspaces ||--o{ reports : "memiliki"
    accounts ||--o{ contents : "milik akun"
    pillars  ||--o{ contents : "kategori"
    accounts ||--o{ reports : "milik akun"
    contents ||--o| reports : "dievaluasi"
    pillars  ||--o{ reports : "kategori"
    accounts ||--o{ tasks : "terkait (opsional)"
    contents ||--o{ tasks : "terkait (opsional)"
    users    ||--o{ tasks : "penanggung jawab"

    plans ||--o{ registration_tokens : "paket token"
    registration_tokens ||--o| workspaces : "ditebus menjadi"
    registration_tokens ||--o| users : "dipakai oleh"
    registration_tokens ||--o| payments : "dibayar"
    workspaces ||--o{ checklist_templates : "memiliki"
    checklist_templates ||--o{ checklist_template_items : "berisi"
```

## 5. Nilai enum

| Enum | Nilai (tersimpan) | Label |
|---|---|---|
| `role` | `admin`, `owner`, `member` | Admin, Pemilik, Anggota |
| `plan.code` | `starter`, `pro` | Starter, Pro |
| `billing_cycle` | `monthly`, `yearly` | Bulanan, Tahunan |
| `workspace.status` | `active`, `suspended` | Aktif, Nonaktif |
| `platform` | `instagram`, `tiktok`, `linkedin`, `facebook`, `youtube`, `x`, `threads` | nama platform |
| `content_type` | `reels`, `carousel`, `feed`, `story`, `video`, `thread` | Reels, Carousel, Feed, Story, Video, Thread |
| `content.status` | `idea`, `production`, `review`, `scheduled`, `published` | Ide, Produksi, Review, Terjadwal, Terbit |
| `task.status` | `not_started`, `in_progress`, `on_hold`, `done` | Belum mulai, Berjalan, Tertunda, Selesai |
| `payment.method` | `transfer`, `qris`, `cash`, `other` | Transfer, QRIS, Tunai, Lainnya |
| `payment.status` | `paid`, `void` | Lunas, Dibatalkan |
| `coupon.type` | `percent`, `fixed`, `free_days` | Persen, Potongan nominal, Gratis hari |
| `announcement.level` | `info`, `important` | Info, Penting |
| `announcement.target` | `all`, `plan`, `workspace` | Semua, Paket tertentu, Pelanggan tertentu |
| `theme_preference` | `system`, `light`, `dark` | Ikuti sistem, Terang, Gelap |
| `effects_preference` | `full`, `lite` | Efek visual Penuh, Hemat |
| `registration_token.status` | `available`, `redeemed`, `revoked` | Tersedia, Terpakai, Dicabut. **Kedaluwarsa** tidak disimpan: dihitung dari `valid_until` bila status masih `available` |
| `impersonation.mode` | `view_only`, `full` | Hanya lihat, Bisa ubah |

## 6. Struktur tabel

Tanda: **PK** kunci utama, **FK** foreign key, **UQ** unik, `?` boleh kosong.

### 6.1 plans
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| code | VARCHAR(20) UQ | `starter`, `pro` |
| name | VARCHAR(60) | |
| description | VARCHAR(255)? | |
| max_accounts | SMALLINT UNSIGNED? | null = tak terbatas |
| max_contents | INT UNSIGNED? | konten aktif (tidak terhapus). null = tak terbatas |
| included_members | SMALLINT UNSIGNED | default 0. Pro = 5 |
| can_add_members | BOOLEAN | Starter = false |
| member_pack_size | TINYINT UNSIGNED | default 5 |
| is_active | BOOLEAN | default true |
| sort_order | SMALLINT UNSIGNED | |
| created_at, updated_at | TIMESTAMP | |

### 6.2 plan_prices
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| plan_id | FK plans, ON DELETE CASCADE | |
| billing_cycle | VARCHAR(10) | monthly / yearly |
| price | BIGINT UNSIGNED | harga satu periode |
| member_pack_price | BIGINT UNSIGNED | harga satu paket anggota untuk satu periode. 0 bila tidak berlaku |
| is_active | BOOLEAN | |
| created_at, updated_at | TIMESTAMP | |

Indeks: UQ `(plan_id, billing_cycle)`.

### 6.3 workspaces
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| name | VARCHAR(120) | nama pelanggan atau usaha |
| plan_id | FK plans, RESTRICT | paket saat ini |
| billing_cycle | VARCHAR(10) | siklus saat ini |
| extra_member_packs | TINYINT UNSIGNED | default 0. Jumlah paket anggota tambahan |
| status | VARCHAR(12) | `active` / `suspended` |
| expires_on | DATE? | **cache** dari periode terakhir (dikelola satu Action). null = belum pernah aktif |
| notes | TEXT? | catatan internal admin |
| created_by | FK users?, SET NULL | admin pembuat |
| deleted_at | TIMESTAMP? | hapus lunak |
| created_at, updated_at | TIMESTAMP | |

Indeks: `(status, expires_on)`, `(plan_id)`, `(deleted_at)`.

### 6.4 users
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces?, CASCADE | null untuk admin |
| name | VARCHAR(100) | |
| username | VARCHAR(30) UQ | huruf kecil, angka, titik, garis bawah. Unik tanpa membedakan huruf. Dipakai untuk masuk (selain email) |
| email | VARCHAR(190) UQ | unik di seluruh sistem |
| password | VARCHAR(255) | ter-hash |
| role | VARCHAR(10) | `admin`, `owner`, `member` |
| is_active | BOOLEAN | default true |
| must_change_password | BOOLEAN | default true untuk akun buatan admin atau owner |
| theme_preference | VARCHAR(10) | default `system` |
| effects_preference | VARCHAR(8) | default `full` |
| last_login_at | DATETIME? | |
| last_login_ip | VARCHAR(45)? | |
| remember_token | VARCHAR(100)? | |
| deleted_at | TIMESTAMP? | |
| created_at, updated_at | TIMESTAMP | |

Indeks: `(workspace_id, role)`, `(workspace_id, is_active)`.
Login menerima `email` atau `username` (dibandingkan tanpa membedakan huruf). Aturan di aplikasi: tepat satu `owner` per workspace; `admin` tidak punya workspace; `member` hanya pada paket yang `can_add_members`.

### 6.5 subscription_periods
Sumber kebenaran masa aktif. Satu baris per periode yang dibayar atau diberikan.

| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces, CASCADE | |
| plan_id | FK plans, RESTRICT | paket pada periode ini |
| billing_cycle | VARCHAR(10) | |
| months | TINYINT UNSIGNED | jumlah bulan yang ditambahkan (1, 12, 24, ...) |
| starts_on | DATE | |
| ends_on | DATE | inklusif |
| payment_id | FK payments?, SET NULL | null untuk periode yang dibuat tanpa pembayaran |
| created_by | FK users?, SET NULL | |
| created_at | TIMESTAMP | |

Indeks: `(workspace_id, ends_on)`, `(ends_on)`.
Aktif bila hari ini antara `starts_on` dan `ends_on` dan `workspaces.status = active`.

### 6.6 payments
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces?, RESTRICT | pembayaran tidak ikut terhapus bersama pelanggan. **Null hanya** selama pembayaran milik token yang belum ditebus. Diisi saat token ditebus |
| plan_id | FK plans, RESTRICT | |
| billing_cycle | VARCHAR(10) | |
| quantity | TINYINT UNSIGNED | jumlah periode, default 1 |
| months | SMALLINT UNSIGNED | quantity × (1 atau 12) |
| base_amount | BIGINT UNSIGNED | harga paket × quantity (nilai saat dicatat) |
| member_packs | TINYINT UNSIGNED | paket anggota tambahan yang dibeli |
| member_amount | BIGINT UNSIGNED | |
| discount_amount | BIGINT UNSIGNED | default 0 |
| coupon_id | FK coupons?, SET NULL | |
| registration_token_id | FK registration_tokens?, SET NULL | terisi bila pembayaran dicatat saat token dibuat |
| total_amount | BIGINT UNSIGNED | base + member − discount. 0 untuk perpanjang gratis |
| is_complimentary | BOOLEAN | perpanjang gratis |
| method | VARCHAR(10) | |
| paid_at | DATETIME | |
| status | VARCHAR(8) | `paid` / `void` |
| note | VARCHAR(255)? | alasan wajib bila gratis |
| proof_path | VARCHAR(255)? | bukti bayar (penyimpanan privat) |
| recorded_by | FK users?, SET NULL | admin |
| voided_at | DATETIME? | |
| voided_by | FK users?, SET NULL | |
| void_reason | VARCHAR(255)? | |
| created_at, updated_at | TIMESTAMP | |

Indeks: `(status, paid_at)`, `(workspace_id, paid_at)`.
Nilai uang adalah **snapshot** saat dicatat, sehingga perubahan harga tidak mengubah riwayat.

### 6.7 coupons
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| code | VARCHAR(40) UQ | disimpan huruf besar |
| name | VARCHAR(100) | |
| type | VARCHAR(12) | `percent`, `fixed`, `free_days` |
| value | INT UNSIGNED | persen (1–100), rupiah, atau jumlah hari |
| plan_id | FK plans?, SET NULL | null = semua paket |
| billing_cycle | VARCHAR(10)? | null = semua siklus |
| valid_from, valid_until | DATE? | |
| max_redemptions | INT UNSIGNED? | null = tanpa batas |
| one_per_workspace | BOOLEAN | default true |
| is_active | BOOLEAN | |
| note | VARCHAR(255)? | |
| created_at, updated_at | TIMESTAMP | |

### 6.8 coupon_redemptions
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| coupon_id | FK coupons, CASCADE | |
| workspace_id | FK workspaces, CASCADE | |
| payment_id | FK payments, CASCADE | |
| discount_amount | BIGINT UNSIGNED | default 0 |
| free_days | SMALLINT UNSIGNED | default 0 |
| redeemed_at | DATETIME | |

Indeks: UQ `(coupon_id, payment_id)`, `(coupon_id, workspace_id)`.

### 6.9 announcements, announcement_reads
`announcements`: id, title VARCHAR(150), body TEXT, level VARCHAR(10), target VARCHAR(10), target_plan_id FK plans? (SET NULL), target_workspace_id FK workspaces? (CASCADE), starts_at DATETIME, ends_at DATETIME?, is_active BOOLEAN, created_by FK users? (SET NULL), timestamps. Indeks `(is_active, starts_at, ends_at)`.

`announcement_reads`: announcement_id FK (CASCADE), user_id FK (CASCADE), read_at DATETIME. **PK** `(announcement_id, user_id)`.

### 6.10 impersonation_logs
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| admin_id | FK users, RESTRICT | |
| target_user_id | FK users, RESTRICT | |
| workspace_id | FK workspaces, RESTRICT | |
| reason | VARCHAR(255) | wajib |
| mode | VARCHAR(10) | `view_only` / `full` |
| started_at | DATETIME | |
| ended_at | DATETIME? | |
| ended_by | VARCHAR(10)? | `manual` / `timeout` |
| ip | VARCHAR(45)? | |

Indeks: `(admin_id, started_at)`, `(workspace_id, started_at)`.

### 6.11 activity_logs
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | BIGINT UNSIGNED? | tanpa FK keras agar log bertahan setelah pelanggan dihapus permanen |
| user_id | BIGINT UNSIGNED? | pelaku |
| impersonator_id | BIGINT UNSIGNED? | admin yang sedang menyamar, bila ada |
| event | VARCHAR(60) | mis. `login`, `login_failed`, `payment.recorded`, `payment.voided`, `subscription.extended`, `team.member_added`, `impersonation.started`, `data.exported`, `content.deleted` |
| subject_type | VARCHAR(60)? | |
| subject_id | BIGINT UNSIGNED? | |
| description | VARCHAR(255) | kalimat yang dibaca manusia |
| properties | JSON? | rincian tambahan |
| ip | VARCHAR(45)? | |
| user_agent | VARCHAR(255)? | |
| created_at | DATETIME | |

Indeks: `(workspace_id, created_at)`, `(event, created_at)`, `(user_id, created_at)`.

### 6.12 app_settings
`key` VARCHAR(60) **PK**, `value` TEXT, `updated_by` FK users? (SET NULL), `updated_at`.
Kunci awal: `expiry_notice_days` ("7,3,1,0"), `grace_days` ("3"), `expiring_soon_days` ("30"), `contact_whatsapp`, `contact_email`, `deletion_purge_days` ("30"), `registration_enabled` ("1"), `token_max_attempts` ("5"), `token_attempt_window_minutes` ("10").

### 6.13 accounts (media sosial)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces, CASCADE | |
| name | VARCHAR(80) | |
| platform | VARCHAR(20) | |
| color | CHAR(7) | hex dari palet preset |
| weekly_target | TINYINT UNSIGNED | default 0 |
| monthly_target | SMALLINT UNSIGNED | default 0 |
| sort_order | INT UNSIGNED | |
| archived_at | TIMESTAMP? | |
| created_at, updated_at | TIMESTAMP | |

Indeks: UQ `(workspace_id, name, platform)`, UQ `(workspace_id, id)` (untuk FK gabungan), `(workspace_id, archived_at)`.

### 6.14 pillars
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces, CASCADE | |
| name | VARCHAR(60) | |
| color | CHAR(7) | |
| archived_at | TIMESTAMP? | |
| created_at, updated_at | TIMESTAMP | |

Indeks: UQ `(workspace_id, name)`, UQ `(workspace_id, id)`.

### 6.15 contents
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces, CASCADE | |
| account_id | FK accounts, RESTRICT | platform diambil dari akun |
| pillar_id | FK pillars?, SET NULL | |
| title | VARCHAR(160) | Judul konten |
| content_type | VARCHAR(12) | Tipe konten |
| status | VARCHAR(12) | default `idea` |
| publish_date | DATE? | Tanggal tayang |
| publish_time | TIME? | jam tayang (opsional) |
| reference_url | VARCHAR(500)? | Referensi |
| brief_url | VARCHAR(500)? | Link brief |
| design_url | VARCHAR(500)? | Link design (Canva/Figma/Drive) |
| hook_text | VARCHAR(300)? | Hook / teks cover |
| body_copy | TEXT? | Body copy |
| caption | TEXT? | Caption |
| board_position | INT UNSIGNED | urutan di kolom status pada Papan |
| created_by | FK users?, SET NULL | |
| updated_by | FK users?, SET NULL | |
| deleted_at | TIMESTAMP? | hapus lunak (untuk "Urungkan"), dibersihkan berkala |
| created_at, updated_at | TIMESTAMP | |

Indeks: `(workspace_id, status, board_position)`, `(workspace_id, publish_date)`, `(workspace_id, account_id, publish_date)`, `(workspace_id, pillar_id)`, `(workspace_id, deleted_at)`.
Pencarian awal memakai `LIKE`. Bila lambat, tambahkan FULLTEXT pada `(title, caption)`.

### 6.16 tasks (Checklist To Do)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces, CASCADE | |
| title | VARCHAR(160) | |
| description | TEXT? | |
| status | VARCHAR(12) | default `not_started` |
| start_date | DATE | wajib |
| end_date | DATE | wajib, `CHECK (end_date >= start_date)` |
| account_id | FK accounts?, SET NULL | |
| content_id | FK contents?, SET NULL | |
| assigned_to | FK users?, SET NULL | anggota tim |
| completed_at | DATETIME? | terisi saat Selesai |
| sort_order | INT UNSIGNED | |
| created_by | FK users?, SET NULL | |
| created_at, updated_at | TIMESTAMP | |

Indeks: `(workspace_id, status, end_date)`, `(workspace_id, assigned_to)`, `(workspace_id, account_id)`.
"Terlambat" tidak disimpan. Dihitung: `end_date < CURDATE() AND status <> 'done'`.

### 6.17 reports
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces, CASCADE | |
| account_id | FK accounts, RESTRICT | |
| content_id | FK contents?, SET NULL, UQ | satu report per konten (UQ mengizinkan banyak NULL) |
| pillar_id | FK pillars?, SET NULL | disalin dari konten bila terhubung |
| title | VARCHAR(160) | judul konten |
| posted_date | DATE | tanggal upload |
| evaluation | TEXT? | evaluasi deskriptif |
| impressions | INT UNSIGNED? | |
| reach | INT UNSIGNED? | |
| views | INT UNSIGNED? | |
| likes | INT UNSIGNED? | |
| comments | INT UNSIGNED? | |
| shares | INT UNSIGNED? | |
| saves | INT UNSIGNED? | |
| link_clicks | INT UNSIGNED? | |
| follower_gain | INT? | bisa negatif |
| engagement_rate | DECIMAL(6,2)? | diisi otomatis saat simpan (lihat PRD bagian 8) |
| created_by | FK users?, SET NULL | |
| created_at, updated_at | TIMESTAMP | |

Indeks: `(workspace_id, posted_date)`, `(workspace_id, account_id, posted_date)`, `(workspace_id, engagement_rate)`, UQ `(content_id)`.

### 6.18 registration_tokens
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| code | VARCHAR(20) UQ | format `CP-XXXX-XXXX-XXXX`, huruf besar. 12 karakter acak dari alfabet 32 karakter tanpa 0, O, 1, I, L |
| plan_id | FK plans, RESTRICT | |
| billing_cycle | VARCHAR(10) | |
| quantity | TINYINT UNSIGNED | jumlah periode, default 1 |
| months | SMALLINT UNSIGNED | quantity × (1 atau 12) |
| extra_member_packs | TINYINT UNSIGNED | default 0 |
| label | VARCHAR(120)? | catatan admin, misal nama pembeli |
| batch_ref | VARCHAR(40)? | pengelompok token yang dibuat bersamaan |
| valid_until | DATE? | batas penebusan. null = tanpa batas |
| status | VARCHAR(10) | `available`, `redeemed`, `revoked` |
| redeemed_at | DATETIME? | |
| redeemed_by | FK users?, SET NULL, **UQ** | pengguna (owner) yang memakai. UQ: satu pengguna satu token |
| workspace_id | FK workspaces?, SET NULL, **UQ** | workspace yang tercipta dari token ini |
| revoked_at | DATETIME? | |
| revoked_by | FK users?, SET NULL | |
| revoke_reason | VARCHAR(255)? | |
| created_by | FK users?, SET NULL | admin |
| created_at, updated_at | TIMESTAMP | |

Indeks: UQ `(code)`, `(status, valid_until)`, `(plan_id)`, `(batch_ref)`.

Aturan penebusan (dalam satu transaksi):
1. `SELECT ... FROM registration_tokens WHERE code = ? FOR UPDATE`.
2. Tolak bila tidak ada, `status <> 'available'`, atau `valid_until < CURDATE()`. Semua penolakan memberi respons yang sama.
3. Buat `workspaces`, `users` (owner), `subscription_periods`, hubungkan `payments` terkait (isi `workspace_id`).
4. Set `status = 'redeemed'`, `redeemed_at`, `redeemed_by`, `workspace_id`.
5. Penebusan kedua pada kode yang sama menemui status `redeemed` dan ditolak. Dua permintaan bersamaan diserialkan oleh `FOR UPDATE`.

Token tidak pernah dihapus (jejak audit), termasuk yang dicabut atau terpakai.

### 6.19 checklist_templates
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces, CASCADE | |
| name | VARCHAR(80) | |
| description | VARCHAR(255)? | |
| content_type | VARCHAR(12)? | saran tipe konten (opsional) |
| sort_order | INT UNSIGNED | |
| archived_at | TIMESTAMP? | |
| created_at, updated_at | TIMESTAMP | |

Indeks: UQ `(workspace_id, name)`, UQ `(workspace_id, id)`.

### 6.20 checklist_template_items
| Kolom | Tipe | Catatan |
|---|---|---|
| id | BIGINT UNSIGNED PK | |
| workspace_id | FK workspaces, CASCADE | |
| template_id | FK checklist_templates, CASCADE | |
| title | VARCHAR(160) | |
| start_offset_days | SMALLINT | hari relatif tanggal acuan. Negatif = sebelum, 0 = hari acuan |
| end_offset_days | SMALLINT | `CHECK (end_offset_days >= start_offset_days)` |
| sort_order | INT UNSIGNED | |
| created_at, updated_at | TIMESTAMP | |

Indeks: `(workspace_id, template_id, sort_order)`.
Contoh: "Tulis naskah" mulai -6, selesai -5 artinya H-6 sampai H-5. Saat template diterapkan dengan tanggal acuan 20 Des, tugas dibuat dengan `start_date` 14 Des dan `end_date` 15 Des. Tugas yang dibuat tidak menyimpan hubungan ke item template, sehingga perubahan template tidak memengaruhinya.

## 7. Contoh query penting

Parameter ditulis `:nama`. Semua query pelanggan selalu menyertakan `workspace_id = :ws`, dalam aplikasi ditambahkan otomatis oleh global scope.

**Status konten (Dashboard D1)**
```sql
SELECT status, COUNT(*) AS total
FROM contents
WHERE workspace_id = :ws AND deleted_at IS NULL
  AND (:acc IS NULL OR account_id = :acc)
GROUP BY status;
```

**Progres target (Dashboard D2)**: jalankan dua kali, untuk minggu dan bulan.
```sql
SELECT account_id, COUNT(*) AS terhitung
FROM contents
WHERE workspace_id = :ws AND deleted_at IS NULL
  AND status IN ('scheduled','published')
  AND publish_date BETWEEN :start AND :end
GROUP BY account_id;
```

**Hitungan konten bulanan di Calendar**
```sql
SELECT publish_date, status, COUNT(*) AS total
FROM contents
WHERE workspace_id = :ws AND deleted_at IS NULL
  AND publish_date BETWEEN :month_start AND :month_end
  AND (:acc IS NULL OR account_id = :acc)
  AND (status IN (:statuses))
GROUP BY publish_date, status;
```

**Tren performa (Dashboard D3)**
```sql
SELECT posted_date,
       SUM(reach) AS reach, SUM(impressions) AS impressions,
       SUM(COALESCE(likes,0)+COALESCE(comments,0)+COALESCE(shares,0)+COALESCE(saves,0)) AS interactions
FROM reports
WHERE workspace_id = :ws AND posted_date BETWEEN :from AND :to
  AND (:acc IS NULL OR account_id = :acc)
GROUP BY posted_date ORDER BY posted_date;
```

**5 terbaik dan 5 terburuk (Dashboard D4)**: ganti `DESC` dengan `ASC` untuk yang terburuk.
```sql
SELECT r.id, r.title, r.engagement_rate, r.reach, a.name AS account
FROM reports r JOIN accounts a ON a.id = r.account_id
WHERE r.workspace_id = :ws AND r.posted_date BETWEEN :from AND :to
  AND r.engagement_rate IS NOT NULL
  AND (:acc IS NULL OR r.account_id = :acc)
ORDER BY r.engagement_rate DESC
LIMIT 5;
```

**Pendapatan per bulan (Admin A19, A20)**
```sql
SELECT DATE_FORMAT(paid_at, '%Y-%m') AS bulan, SUM(total_amount) AS pendapatan
FROM payments
WHERE status = 'paid' AND paid_at >= :from
GROUP BY bulan ORDER BY bulan;
```

**Akan habis**
```sql
SELECT id, name, expires_on, DATEDIFF(expires_on, CURDATE()) AS sisa_hari
FROM workspaces
WHERE status = 'active' AND deleted_at IS NULL
  AND expires_on BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL :days DAY)
ORDER BY expires_on;
```

**MRR**: periode yang sedang berjalan, nilai pembayaran dibagi jumlah bulan.
```sql
SELECT COALESCE(SUM(pay.total_amount / p.months), 0) AS mrr
FROM subscription_periods p
JOIN workspaces w ON w.id = p.workspace_id AND w.status = 'active' AND w.deleted_at IS NULL
LEFT JOIN payments pay ON pay.id = p.payment_id AND pay.status = 'paid'
WHERE CURDATE() BETWEEN p.starts_on AND p.ends_on;
```

**Churn bulan tertentu** (periode yang berakhir di bulan itu dan tidak disambung dalam masa tenggang)
```sql
SELECT COUNT(*) AS jatuh_tempo,
       SUM(NOT EXISTS (
         SELECT 1 FROM subscription_periods n
         WHERE n.workspace_id = p.workspace_id
           AND n.ends_on > p.ends_on
           AND n.starts_on <= DATE_ADD(p.ends_on, INTERVAL :grace DAY)
       )) AS berhenti
FROM subscription_periods p
WHERE p.ends_on >= :month_start AND p.ends_on < :next_month_start;
-- churn % = berhenti / jatuh_tempo * 100
```

**Ringkasan token (Admin)**
```sql
SELECT
  SUM(status = 'available' AND (valid_until IS NULL OR valid_until >= CURDATE())) AS tersedia,
  SUM(status = 'available' AND valid_until < CURDATE())                        AS kedaluwarsa,
  SUM(status = 'redeemed')                                                    AS terpakai,
  SUM(status = 'revoked')                                                     AS dicabut
FROM registration_tokens;
```

## 8. Siklus data

| Kejadian | Yang terjadi di database |
|---|---|
| Admin membuat pelanggan manual | baris `workspaces` + `users` (owner), opsional `payments` + `subscription_periods`, template checklist bawaan disalin ke workspace |
| Admin membuat token | baris `registration_tokens` (satu per kode). Bila pembayaran dicatat: baris `payments` dengan `workspace_id` null dan `registration_token_id` terisi |
| Pelanggan menebus token | satu transaksi: kunci token, buat `workspaces`, `users`, `subscription_periods`, isi `payments.workspace_id`, salin template checklist bawaan, tandai token `redeemed` |
| Admin mencabut token | `status = revoked` dengan alasan. Pembayaran terkait (bila ada) dibatalkan (void) jika admin memilih demikian |
| Admin mencatat pembayaran | baris `payments`, baris `subscription_periods` (mulai dari `max(hari ini, expires_on + 1)`), `workspaces.expires_on`, `plan_id`, `billing_cycle`, `extra_member_packs` diperbarui. Satu transaksi |
| Pembayaran dibatalkan | `payments.status = void`, periode terkait dihapus, `expires_on` dihitung ulang dari periode tersisa. Satu transaksi |
| Perpanjang gratis | `payments` dengan `is_complimentary = 1`, `total_amount = 0`, alasan wajib |
| Hapus pelanggan | `workspaces.deleted_at` dan `users.deleted_at` diisi. Pembersihan permanen oleh perintah terjadwal setelah `deletion_purge_days` (data pelanggan terhapus lewat CASCADE, `payments` dan `activity_logs` tetap sebagai arsip) |
| Hapus konten | `contents.deleted_at` diisi. Pembersihan permanen setelah 30 hari |
| Turun paket | Tidak ada data dihapus. Batas hanya mencegah penambahan baru |

## 9. Urutan migration

1. `plans`, `plan_prices`
2. `workspaces` (tanpa FK ke `users` dulu)
3. `users` (tambah kolom `workspace_id`, `role`, dan lainnya ke tabel yang sudah ada), lalu FK `workspaces.created_by`
4. `registration_tokens` (kolom `redeemed_by` dan `workspace_id` ditambahkan setelah tabel pengguna dan workspace ada), `payments`, `subscription_periods`
5. `coupons`, `coupon_redemptions`
6. `accounts`, `pillars`
7. `contents`
8. `checklist_templates`, `checklist_template_items`, `tasks`, `reports`
9. `announcements`, `announcement_reads`
10. `impersonation_logs`, `activity_logs`, `app_settings`, `notifications`
11. FK gabungan penguat tenant (bagian 2 butir 4)
12. Migrasi data dari struktur lama (lihat bagian 10)

## 10. Migrasi dari proyek yang sudah ada

1. Buat satu `workspace` untuk setiap pengguna pelanggan yang ada, isi `plan_id` dan `billing_cycle` dari kolom paket lama, `expires_on` dari masa aktif lama.
2. Isi `users.workspace_id` dan `role = owner`. Pengguna admin tetap `role = admin`, `workspace_id` null.
3. Buat satu `subscription_periods` per pelanggan yang menutupi masa aktif lama (tanpa pembayaran), supaya angka MRR dan churn mulai benar dari catatan pembayaran berikutnya.
4. Isi `workspace_id` pada semua data akun dan konten lama.
5. Isi `users.username` dari bagian lokal email (huruf kecil, buang karakter tidak valid, tambah angka bila bentrok). Isi `effects_preference = full`.
6. Salin template checklist bawaan ke setiap workspace yang sudah ada.
7. Jalankan di database salinan dulu, bandingkan jumlah baris sebelum dan sesudah.

## 11. Data awal (seeder)

- `plans`: Starter dan Pro dengan batas contoh di PRD bagian 3.1.
- `plan_prices`: harga contoh untuk bulanan dan tahunan (ubah dari admin sebelum dipakai).
- `app_settings`: nilai default bagian 6.12.
- Satu pengguna admin dari `.env`.
- Pada lingkungan lokal saja: satu workspace demo Pro dengan 3 akun, 5 pilar, 7 konten, beberapa report dan tugas.

## 12. Catatan XAMPP/MariaDB

- Aktifkan `innodb_file_per_table` (default) dan pastikan `sql_mode` strict.
- `CHECK` diterapkan mulai MariaDB 10.2.1 dan MySQL 8.0.16. Tetap validasi juga di aplikasi.
- Hindari kolom `GENERATED` untuk engagement rate agar portabel antara MySQL dan MariaDB. Nilainya dihitung di Action saat menyimpan.
- Cadangan: `mysqldump --single-transaction` terjadwal, simpan di luar folder web, dan uji pemulihan berkala.
- Template checklist bawaan (Reels, Carousel, Feed, Story, Video, Thread) disalin ke setiap workspace baru oleh Action `CreateWorkspace`, baik lewat token maupun pembuatan manual oleh admin.
- Token contoh untuk lingkungan lokal: beberapa token Tersedia, satu Terpakai, satu Dicabut, satu Kedaluwarsa.
