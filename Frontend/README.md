# MowTitis Frontend

Frontend aplikasi manajemen peternakan dan deteksi kesehatan ambing sapi.

## Teknologi

- React 19
- TypeScript
- Vite 8
- Supabase
- Tailwind CSS melalui utility class yang digunakan di komponen
- Bun

## Menjalankan Lokal

Prasyarat:

- Bun terpasang
- Supabase project aktif
- Backend AI berjalan jika ingin memakai inferensi CNN dari server

Instalasi dependency:

```bash
bun install
```

Jalankan development server:

```bash
bun run dev
```

Mode HTTPS/host lokal:

```bash
bun run host
```

Build production:

```bash
bun run build
```

Preview hasil build:

```bash
bun run preview
```

Lint:

```bash
bun run lint
```

## Environment Variable

Buat file `.env.local` di folder `Frontend`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_AI_API_URL=http://localhost:8000
```

Jangan commit file `.env.local` atau credential apa pun.

## Fitur Utama

- Login berbasis Supabase dengan role `owner` dan `farmer`.
- Dashboard peternakan, produksi susu, kas, katalog sapi, dan rekam medis.
- Deteksi kesehatan ambing menggunakan CNN.
- Hasil CNN dengan aturan bisnis: confidence di bawah `60%` dinyatakan `Mastitis / Sakit`.
- Pesan WhatsApp hasil deteksi memakai data aktual dari hasil inference, bukan template statis.
- Tombol logout mobile tersedia di navigasi bawah dengan label `Keluar`.

## Alur Deteksi CNN

1. Pilih sapi.
2. Ambil foto melalui kamera atau unggah gambar.
3. Frontend mengirim gambar ke endpoint `/api/predict/image`.
4. Hasil inference disimpan di `sessionStorage` dengan key `mowtitis_last_prediction`.
5. Halaman hasil menampilkan status dan detail deteksi.
6. Tombol WhatsApp membentuk pesan berdasarkan payload hasil deteksi aktual.

Threshold ditetapkan di:

```text
src/lib/aiApi.ts
```

Konstanta: `CNN_SICK_THRESHOLD = 60`.

## Struktur Direktori

```text
src/
├── Dashboard/       Dashboard owner dan farmer
├── Yolo/            Kamera, inference, dan hasil deteksi CNN
├── Kawanan/         Katalog dan ringkasan sapi
├── Kas/             Modul kas dan laporan WhatsApp
├── Profile/         Profil serta riwayat sapi
├── components/      Navigasi dan komponen bersama
├── hooks/           Hook data Supabase dan cuaca
└── lib/             Client Supabase, API AI, dan API cuaca
```

## Verifikasi Sebelum Selesai

```bash
bun run build
```

Build harus selesai tanpa error.