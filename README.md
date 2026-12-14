# WebPortofolio2 — Kelompok 2 (UI Lanjut)

Repository pengembangan **Website Portofolio Kelompok 2** untuk Tugas Besar mata kuliah **UI Lanjut**. Aplikasi ini menyajikan profil tim, katalog proyek portofolio, studi kasus detail tiap proyek, serta formulir kontak yang terhubung langsung ke REST API **MockAPI**.

---

## Anggota Kelompok 2

1. **Satria Faza Lutfian**
2. **Dimas Berlian Moeslim**
3. **Fakhri Muhammad**
4. **Khansa Khairun Nisa**
5. **Alizha Tiara Syafahira**
6. **Muhammad Anshari Hakam**

---

## Fitur Utama Aplikasi

- **Beranda / Overview (`/`)** — Bagian _Hero_ dengan _Quick Search_ menuju Showcase Proyek, 3 kartu **Sorotan Proyek** yang diacak setiap kali halaman dimuat dari API, serta ajakan (_CTA_) ke halaman Tim Kami dan Kontak.
- **Tim Kami (`/team` & `/team/:id`)** — Direktori 6 anggota Kelompok 2 beserta halaman profil detail yang menampilkan bio, daftar keahlian, tautan kontak/sosial, dan proyek.
- **Showcase Proyek (`/projects`)** — Katalog proyek interaktif dengan pencarian _real-time_, filter kategori dinamis mengikuti data JSON dari MockAPI, filter berdasarkan kontributor (`?member=`), serta paginasi 6 proyek per halaman.
- **Detail Proyek (`/projects/:id`)** — Menampilkan tujuan proyek, latar belakang, fitur utama, _tech stack_, galeri visual (beserta _fallback_ rapi bila gambar belum tersedia), dan kontributor asli dari API, dilengkapi **sticky breadcrumb** kontekstual (_Overview → Showcase Proyek → Detail_ maupun _Overview → Tim Kami → Anggota → Detail_).
- **Kontak (`/contact`)** — Formulir kirim pesan dengan validasi input _real-time_, modal konfirmasi pengiriman, serta daftar kontak langsung tiap anggota.

---

## GitHub Project & Pembagian 2 Sprint

Progres pekerjaan tim dikelola melalui GitHub Projects (**12 item — 2 Sprint**, pembagian merata **1 Feature + 1 Task** per anggota):

🔗 **[Kelompok 2 - Website Portofolio Kelompok (Project #4)](https://github.com/users/satriafazal/projects/4)**

### Sprint 1: Fondasi, Desain & Halaman Awal

- `#1` `[Task]` Setup Project Web, Struktur Folder & Kerangka Navigasi
- `#2` `[Task]` Desain Tampilan UI & Komponen Dasar Reusable
- `#3` `[Task]` Setup Data MockAPI & Dokumentasi Kontrak Endpoint
- `#4` `[Feature]` Halaman Home / Landing Page & Highlight Proyek
- `#5` `[Feature]` Halaman About Team & Detail Profil Anggota
- `#6` `[Feature]` Halaman Kontak & Validasi Form Pesan

### Sprint 2: Fitur Inti, Pengujian & Persiapan Demo

- `#7` `[Feature]` Fitur Detail Proyek & Alur Navigasi (User Flow)
- `#8` `[Feature]` Fitur Showcase Proyek, Search & Filter Kategori
- `#9` `[Feature]` Integrasi Live API ke UI + Handling Loading, Error & Kosong
- `#10` `[Task]` Testing Aplikasi (Test Case, Unit Test & Catat Hasil Uji)
- `#11` `[Task]` Uji Tampilan Responsif & Audit UX (Desktop & Mobile)
- `#12` `[Task]` Deploy Website ke Vercel & Buat Slide Pitch Deck

---

## Tech Stack

- **Frontend:** Vue 3, Vite, Vue Router
- **State Management:** Pinia
- **Styling:** Tailwind CSS
- **Testing:** Vitest + Vue Test Utils (`jsdom`)
- **API & Data:** MockAPI REST Endpoint
- **Hosting:** Vercel

---
