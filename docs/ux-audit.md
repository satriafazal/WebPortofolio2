# Audit UX & Uji Tampilan Responsif (Issue #11)

Penanggung jawab: Alizha (branch `alizha`)
Tanggal audit: 13 Desember 2026
Basis kode: `main` @ `2046051` (sudah termasuk PR #19 s.d. #22)

## 1. Ruang lingkup & metode

Halaman yang diuji: **Home**, **Team**, **MemberDetail**, **Projects** (termasuk filter `?member=`), **ProjectDetail**, dan **Contact**.

| Viewport | Lebar × tinggi | Mewakili |
| --- | --- | --- |
| Mobile kecil | 360 × 740 | Android entry-level |
| Mobile | 390 × 844 | iPhone 12–15 |
| Tablet | 768 × 1024 | iPad portrait |
| Laptop kecil | 1024 × 768 | iPad landscape / laptop 11" |
| Desktop | 1440 × 900 | Laptop/desktop umum |

Cara pengujian:

1. Review kode seluruh view dan komponen (`src/views`, `src/components`, `main.css`).
2. Build produksi (`npm run build`) lalu `vite preview`, dibuka dengan Chromium (Playwright) di kelima viewport.
3. Script otomatis mengukur per halaman:
   - **overflow horizontal**: `document.scrollWidth − clientWidth` (harus 0);
   - elemen yang keluar dari layar (di luar kontainer scroll);
   - **teks terpotong**: elemen `truncate`/`line-clamp` yang isinya tidak muat.
4. Screenshot full-page di 390, 768, dan 1440 px dicek manual.

Data uji: respons API disimulasikan sesuai `docs/api-contract.md` (6 anggota, 9 proyek), sengaja memakai **nama panjang, judul proyek panjang, kategori panjang, dan URL panjang tanpa spasi** untuk menguji kasus terburuk.

## 2. Ringkasan hasil

| Halaman | Sebelum | Sesudah |
| --- | --- | --- |
| Home | Placeholder pencarian terpotong di mobile, judul kartu terpotong 1 baris | ✅ |
| Team | Nama anggota panjang terpotong (1 baris) | ✅ |
| MemberDetail | Judul "Proyek oleh …" terjepit dengan link di mobile | ✅ |
| Projects | Tombol paginasi & chip filter terlalu kecil untuk disentuh, scrollbar strip filter tampil | ✅ |
| ProjectDetail | **Overflow horizontal 397–427 px di mobile & 127 px di tablet** (teks/URL panjang), baris kontributor terjepit | ✅ 0 px |
| Contact | Nama & peran anggota terpotong ("Satria F…", "Mahasis…") di semua ukuran layar | ✅ |
| Global | Indikator fokus keyboard dimatikan total, drawer mobile tidak tertutup saat tombol Back | ✅ |

Setelah perbaikan: **overflow horizontal = 0 px di seluruh 6 halaman × 5 viewport**.

## 3. Temuan & perbaikan

Tingkat: **Tinggi** = merusak layout / menghambat penggunaan, **Sedang** = informasi hilang atau feedback kurang jelas, **Rendah** = kosmetik.

### 3.1 Overflow horizontal

| # | Temuan | Tingkat | Perbaikan | File |
| --- | --- | --- | --- | --- |
| O1 | Di ProjectDetail, kata/URL panjang di deskripsi membuat seluruh halaman bisa digeser ke samping (397 px ekstra di 390 px, 127 px di 768 px). | Tinggi | Utility baru `.text-safe` (`overflow-wrap: anywhere`) dipasang pada judul, tujuan, latar belakang, dan fitur. | `main.css`, `ProjectDetailView.vue` |
| O2 | Strip filter kategori adalah flex item tanpa `min-w-0`, berisiko mendorong lebar halaman di tablet. | Sedang | `min-w-0 flex-1` pada `ProjectFilter` di `ProjectsView`. | `ProjectsView.vue` |
| O3 | Class `scrollbar-none` dipakai tapi tidak pernah didefinisikan (Tailwind 3 tidak punya), sehingga scrollbar abu-abu muncul di breadcrumb, filter, dan galeri. | Rendah | Definisikan `.scrollbar-none` di `main.css`. | `main.css` |

### 3.2 Teks terpotong

| # | Temuan | Tingkat | Perbaikan | File |
| --- | --- | --- | --- | --- |
| T1 | Kontak Anggota: nama & peran memakai `truncate` sementara 3 tombol (Email/GH/LI) `shrink-0`, sehingga di 360–390 px nama tinggal ±6 karakter ("Muham…"); di desktop pun masih terpotong. | Tinggi | Baris dibuat `flex-wrap`: info anggota mengambil sisa ruang dan boleh 2 baris, tombol pindah ke baris bawah jika tidak muat. | `ContactView.vue` |
| T2 | Judul proyek di kartu `line-clamp-1`: judul seperti "Dashboard OBE - Outcome-Based Education…" terpotong di semua viewport. | Sedang | `line-clamp-2` + atribut `title` (judul lengkap saat hover). | `ProjectCard.vue` |
| T3 | Nama anggota di kartu Team `line-clamp-1` ("Muhammad Fakhri Ramadhan…"). | Sedang | Clamp dihapus, nama boleh membungkus. | `MemberCard.vue` |
| T4 | Placeholder pencarian Home terlalu panjang untuk mobile ("Cari proyek, topik, atau t"). | Sedang | Placeholder diringkas, tombol jadi "Cari" di < 640 px, input diberi `min-w-0`. | `HomeView.vue` |
| T5 | Heading "Proyek oleh {nama}" dan link "← Lihat Semua Anggota" berbagi satu baris di mobile; heading terjepit & link pecah 3 baris. | Sedang | Disusun vertikal di mobile, sejajar di ≥ 640 px. | `MemberDetailView.vue` |
| T6 | Baris kontributor (nama ↔ peran) `justify-between` tanpa wrap: peran pecah per kata di mobile. | Rendah | `flex-wrap` + `gap`, peran turun ke bawah nama jika sempit. | `ProjectDetailView.vue` |
| T7 | Badge kategori panjang di thumbnail kartu tidak dibatasi lebarnya. | Rendah | Dibatasi lebar kartu + `truncate` + `title`. | `ProjectCard.vue` |
| T8 | Breadcrumb item terakhir `max-w-xs` (320 px) terlalu lebar untuk 360 px. | Rendah | `max-w-[55vw]` di mobile + `title`. Judul lengkap tetap tampil di H1 tepat di bawahnya. | `AppBreadcrumb.vue` |

Pemotongan yang **sengaja dipertahankan**: ringkasan proyek (`line-clamp-2`) dan bio anggota (`line-clamp-2`) di kartu, karena teks lengkap ada di halaman detail.

### 3.3 Feedback interaksi

| # | Temuan | Tingkat | Perbaikan | File |
| --- | --- | --- | --- | --- |
| F1 | `main.css` mematikan `outline` dan `box-shadow` untuk **semua** `:focus`/`:active` dengan `!important`, ditambah `focus:outline-none` di 23 elemen. Pengguna keyboard tidak bisa melihat posisi fokus. | Tinggi | Outline hanya disembunyikan untuk klik mouse (`:focus:not(:focus-visible)`); fokus keyboard menampilkan cincin 2 px (hitam / putih di dark mode, lebih halus untuk input). `focus:outline-none` dihapus. | `main.css`, semua komponen |
| F2 | Rule global `:active { box-shadow: none !important }` ikut menghapus shadow tombol utama saat ditekan. | Rendah | Ikut terhapus bersama F1. | `main.css` |
| F3 | Thumbnail galeri aktif memakai `scale-102`, class yang tidak ada di Tailwind, jadi tidak ada efek. Tombol thumbnail juga tanpa label. | Sedang | Class dihapus (border tebal sudah jadi penanda), ditambah `aria-label` & `aria-pressed`. | `ProjectDetailView.vue` |
| F4 | Target sentuh kecil: paginasi 32 px, chip filter ±28 px, link GH/LI di kartu tim ±16 px. Rekomendasi minimal ±40–44 px. | Sedang | Paginasi 40 px, chip filter `py-2`, tombol prev/next `py-2.5`, area klik GH/LI/Email diperbesar. | `ProjectsView.vue`, `ProjectFilter.vue`, `MemberCard.vue`, `ContactView.vue` |
| F5 | Di mobile hover tidak ada, dan tap-highlight dimatikan, sehingga tap pada kartu/tombol tidak memberi respons visual. | Sedang | Efek `active:scale` pada kartu proyek, chip, paginasi, dan tombol kontak; `focus-within` pada kartu. | beberapa komponen |
| F6 | Drawer menu mobile tetap terbuka bila rute berubah lewat tombol Back browser atau link di luar drawer. | Sedang | `watch(route.fullPath)` menutup drawer otomatis. | `AppNavbar.vue` |
| F7 | Link aktif di drawer mobile hanya dibedakan dari ketebalan font. | Rendah | Link aktif diberi latar + `aria-current="page"` (juga di nav desktop). | `AppNavbar.vue` |
| F8 | Form pencarian Home tidak memberi tanda saat input fokus. | Rendah | Border pill menebal saat `focus-within`. | `HomeView.vue` |
| F9 | Tombol "Ulangi Permintaan" di Projects & MemberDetail memanggil `fetchProjects` dengan event klik sebagai argumen. | Rendah | Diganti `fetchProjects()`. | `ProjectsView.vue`, `MemberDetailView.vue` |

## 4. Yang sudah baik (tidak diubah)

- Navbar fixed + breadcrumb sticky tidak menutupi konten (offset `pt-16` sudah tepat).
- Grid kartu turun ke 1 kolom di < 768 px dan 3 kolom di ≥ 1024 px secara konsisten.
- State loading (skeleton), error (dengan tombol ulang), dan kosong ada di semua halaman data.
- Validasi form Contact jelas: pesan per kolom, fokus pindah ke kolom pertama yang salah, tombol kirim menampilkan spinner & teks "Mengirim pesan…", modal sukses.
- Tombol simulasi error MockAPI memberi warna status yang jelas (hijau/merah).

## 5. Catatan & rekomendasi lanjutan

- Pengujian memakai data simulasi karena host MockAPI tidak dapat diakses dari lingkungan pengujian. Sebaiknya dicek sekali lagi dengan data live setelah deploy.
- Belum diuji di Safari iOS fisik; video hero (`autoplay muted playsinline`) sebaiknya dicek di perangkat nyata.
- Kontras teks `text-ink-muted` (#6B6B6B) di atas putih ±5.3:1, sudah lolos WCAG AA untuk teks normal.
- Dark mode ikut diuntungkan oleh perbaikan di atas, tetapi belum diaudit terpisah.

## 6. Verifikasi build

```
$ npm run build
vite v6.4.6 building for production...
✓ 52 modules transformed.
✓ built
```
