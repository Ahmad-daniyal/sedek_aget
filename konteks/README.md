# Lokalin (sedek_aget)

Marketplace digital UMKM lokal — proyek **Lomba Clean Code Web Programming —
INFORMIND FEST VOL. II** (HIMAIF UNIBI), subtema **EKRAF (Ekonomi Kreatif)**.

> **Brand produk:** **Lokalin** dipakai pada UI dan dokumentasi. Nama teknis
> `sedek_aget` (repo, folder root, database, package, env) tetap dipertahankan.

## Deskripsi

Platform marketplace digital yang mengintegrasikan berbagai UMKM lokal dalam
satu ekosistem — menerima semua skala usaha, dari pedagang gerobak, usaha
rumahan, warung, toko, hingga penyedia jasa. Pembeli dapat menemukan UMKM di
sekitarnya lewat peta, berbelanja produk, melakukan pre-order, dan booking
layanan. Pendaftaran usaha diverifikasi secara inklusif berbasis bukti
(evidence-based) menggunakan AI.

## Fitur Utama

- Marketplace produk & jasa multi-vendor UMKM.
- Sistem peran **ADMIN / SELLER / BUYER** dengan RBAC dan dashboard terpisah.
- Pengelolaan toko dan produk oleh penjual (scoped ke pemiliknya).
- Lowongan pekerjaan dari UMKM + moderasi admin.
- Direktori & peta UMKM lokal (Google Maps JavaScript API).
- Pre-order / pesanan khusus dan booking layanan (pickup / delivery).
- Pembayaran online (Midtrans Snap) dan pembayaran langsung di toko.
- AI-Powered UMKM Verification — inklusif, berbasis bukti usaha.
- Dashboard pembeli, penjual, dan admin + laporan & grafik (Chart.js).

## Tech Stack

| Layer          | Teknologi                                               |
| -------------- | ------------------------------------------------------- |
| Frontend       | React.js + Vite (JavaScript `.jsx`)                     |
| UI             | Bootstrap 5.3 + Custom CSS, Bootstrap Icons, AOS        |
| Backend        | Laravel 13 + PHP 8.3+ (REST API)                        |
| Database       | MySQL 8.4 + Eloquent ORM                                |
| Autentikasi    | Laravel Sanctum — SPA cookie + CSRF                     |
| Background job | Laravel Queue + Redis (`predis/predis`)                 |
| Pembayaran     | Midtrans Snap                                           |
| Peta           | Google Maps JavaScript API                              |
| Grafik         | Chart.js                                                |
| Deployment     | Docker + Nginx                                          |

Aturan proyek: **tidak menggunakan** Express.js, Node.js sebagai backend,
TypeScript, Next.js, Vue, Nuxt, CodeIgniter, maupun Tailwind CSS. Blade tidak
dipakai sebagai frontend. Selengkapnya di [rules.md](./rules.md).

## Struktur Proyek

Struktur monorepo (detail lengkap di
[konteks/konsep.md](./konsep.md)):

```
sedek_aget/
├── frontend/            # React + Vite (.jsx)
├── backend/             # Laravel 13 + PHP (Eloquent)
├── konteks/             # Dokumen acuan proyek & aturan AI
│   ├── README.md
│   ├── konsep.md
│   ├── rules.md
│   └── STRUKTUR_CODE.md
├── .github/workflows/   # CI: lint + build check (syarat lomba)
├── docker-compose.yml   # MySQL 8.4 + Redis untuk development
├── AGENTS.md            # Instruksi wajib untuk agen AI
└── README.md
```

## Cara Menjalankan Proyek

Prasyarat: PHP 8.3+ & Composer 2, [Node.js](https://nodejs.org/) LTS,
MySQL 8.4, dan Redis.

```bash
# 1. Clone repositori
git clone <URL-REPO-TIM>
cd sedek_aget

# 2. Database & Redis
docker compose up -d mysql redis

# 3. Backend (terminal pertama)
cd backend
cp .env.example .env    # isi kredensial: database, Redis, Midtrans, API AI
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve --port=5000

# 4. Frontend (terminal kedua)
cd frontend
npm install
cp .env.example .env
npm run dev
```

> Worker antrean: `php artisan queue:work redis` dari folder `backend`.
> Detail lengkap ada di `README.md` root.

## Dokumentasi

- [rules.md](./rules.md) — aturan pengembangan clean code & ketentuan lomba.
- [konsep.md](./konsep.md) — konsep, arsitektur, database, dan sistem
  verifikasi.
- `Guidebook_CleanCode_informindfest.pdf` — panduan resmi lomba.

## Catatan Perubahan

### 19 November 2026

- Migrasi backend dari Express.js/Prisma/BullMQ ke **Laravel 13 + Eloquent +
  Laravel Queue (Redis)**. Alasan: kepatuhan stack lomba dan dukungan penuh
  ekosistem Laravel untuk otorisasi, migrasi, dan antrean.
- Aturan lama yang melarang Laravel dicabut di `rules.md`, `konsep.md`,
  `STRUKTUR_CODE.md`, `AGENTS.md`, dan `README.md` root.
- Kontrak 8 endpoint API dipertahankan persis; autentikasi kini Sanctum SPA
  cookie dengan bootstrap CSRF di frontend.
- Database hanya memigrasi 6 model yang benar-benar ada (bukan ~40 tabel
  konseptual); integrasi Midtrans/AI tetap berupa konfigurasi + mock.

### 12 November 2026

- Mengganti peta dari Leaflet + OpenStreetMap ke **Google Maps JavaScript
  API** dengan library `@vis.gl/react-google-maps` pada frontend.
- Menambahkan `VITE_GOOGLE_MAPS_API_KEY` pada environment frontend.

### 11 November 2026

- Menambahkan `rules.md` — aturan pengembangan clean code dan ketentuan
  lomba hasil analisis *Guidebook Clean Code INFORMIND FEST VOL. II*
  (mencakup spesifikasi teknis, bobot penilaian, larangan diskualifikasi,
  dan checklist sebelum submit).
- Melengkapi `README.md` — menambahkan deskripsi proyek, cara menjalankan,
  tech stack, struktur proyek, dan tautan aturan pengembangan (sesuai
  ketentuan guidebook bahwa README wajib memuat cara menjalankan proyek).
- Menambahkan `konteks/konsep.md` — dokumen konsep lengkap marketplace digital
  UMKM (arsitektur, fitur, proses bisnis, database, sistem verifikasi AI,
  roadmap, dan batasan MVP untuk lomba), dengan penamaan diseragamkan ke
  `sedek_aget` (nama produk final menyusul).
- Memperbarui `rules.md` — menambahkan stack final proyek (saat itu
  React+Vite, Bootstrap 5.3, Express, MySQL+Prisma, Redis+BullMQ, Midtrans,
  Leaflet, Chart.js, Docker+Nginx) beserta larangan teknologi, aturan
  anti-duplikasi CRUD, integrasi &
  keamanan proyek, prioritas MVP & kesiapan demo, serta checklist yang
  diperluas.
- Memperbarui `README.md` — mendeklarasikan subtema **EKRAF**, deskripsi
  marketplace digital UMKM, fitur utama, tech stack nyata, struktur target
  monorepo, cara menjalankan, dan tautan `konteks/konsep.md`.
