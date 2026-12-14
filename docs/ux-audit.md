# Audit UX & Uji Tampilan Responsif (Issue #11)

Dokumen ini merangkum pemeriksaan kenyamanan penggunaan (*User Experience* / UX) dan kerapian tampilan di berbagai ukuran layar untuk aplikasi **WebPortofolio2** (Kelompok 2). Ditulis dengan bahasa teknis yang sederhana agar mudah dipahami baik oleh pengembang maupun pembaca non-teknis.

- **Penanggung jawab awal:** Alizha (Issue #11, branch `alizha`)
- **Tanggal audit awal:** 13 Desember 2026 (diperbarui menyesuaikan kondisi sistem terbaru: 14 Desember 2026)
- **Lingkup halaman:** **Home / Overview** (`/`), **Team** (`/team`), **MemberDetail** (`/team/:id`), **Projects** (`/projects` termasuk filter `?member=`), **ProjectDetail** (`/projects/:id`), dan **Contact** (`/contact`).

---

## 1. Apa yang Diuji & Bagaimana Cara Mengujinya?

Aplikasi diuji pada **5 ukuran layar berbeda** (*viewport*) untuk memastikan tampilan tidak berantakan dari layar HP kecil sampai monitor desktop:

| Ukuran Layar | Resolusi (Lebar × Tinggi) | Contoh Perangkat |
| --- | --- | --- |
| Mobile kecil | `360 × 740` | Ponsel Android entry-level |
| Mobile standar | `390 × 844` | iPhone 12–15 / ponsel modern |
| Tablet | `768 × 1024` | iPad mode tegak (*portrait*) |
| Laptop kecil | `1024 × 768` | iPad mendatar / laptop 11 inci |
| Desktop | `1440 × 900` | Laptop & monitor umum |

### Metode Pemeriksaan
1. **Pengecekan Kode Antarmuka:** Meninjau seluruh halaman (`src/views/`), komponen (`src/components/`), dan aturan gaya global (`src/assets/styles/main.css`).
2. **Uji Tampilan di Browser Nyata:** Menjalankan build produksi (`npm run build`) dan membuka seluruh halaman di browser Chromium pada berbagai ukuran layar untuk memeriksa:
   - **Geser Samping (*Horizontal Overflow*):** Memastikan halaman tidak melebar keluar layar (`scrollWidth - clientWidth = 0`), sehingga pengguna tidak perlu menggeser layar ke kiri/kanan.
   - **Teks Terpotong:** Memastikan nama anggota, judul proyek, dan tombol tetap terbaca jelas tanpa terpotong secara mengganggu.
   - **Respon Sentuhan & Keyboard:** Memastikan tombol cukup besar untuk disentuh jari di HP dan pengguna keyboard (`Tab`) bisa melihat indikator fokus dengan jelas.

---

## 2. Ringkasan Kondisi Sebelum vs Sesudah Perbaikan

| Halaman | Masalah Sebelumnya | Status Sekarang |
| --- | --- | --- |
| **Beranda (`/`)** | Teks placeholder pencarian kepanjangan di layar HP; judul kartu proyek kepotong 1 baris. | ✅ **Rapi** (0 px overflow) |
| **Tim Kami (`/team`)** | Nama anggota yang panjang terpotong 1 baris (`...`). | ✅ **Rapi** |
| **Detail Anggota (`/team/:id`)** | Judul *"Proyek oleh..."* dan tautan kembali saling berimpitan di layar HP. | ✅ **Rapi** |
| **Showcase Proyek (`/projects`)** | Tombol halaman & filter terlalu kecil untuk jari di HP; muncul garis scrollbar abu-abu di bawah filter. | ✅ **Rapi** |
| **Detail Proyek (`/projects/:id`)** | **Layar melebar ke samping** (`397–427 px` di HP, `127 px` di tablet) akibat teks/URL panjang; baris kontributor terjepit. | ✅ **Rapi (0 px overflow)** |
| **Kontak (`/contact`)** | Nama dan peran anggota terpotong pendek (*"Satria F…"*, *"Mahasis…"*) di berbagai ukuran layar. | ✅ **Rapi** |
| **Global (Navbar & Aksesibilitas)** | Garis fokus keyboard (`Tab`) dimatikan total; menu drawer HP tidak otomatis menutup saat tombol Back ditekan. | ✅ **Rapi** |

---

## 3. Penjelasan Masalah & Perbaikan (Per Kategori)

> **Keterangan Tingkat Dampak:**
> **Tinggi** = merusak tata letak / menyulitkan pengguna · **Sedang** = informasi terpotong / respon kurang jelas · **Rendah** = penyempurnaan visual.

### 3.1 Masalah Layar Melebar ke Samping (*Horizontal Overflow*)

*Overflow horizontal* terjadi saat ada teks panjang atau barisan tombol yang memaksa lebar halaman melebihi ukuran layar, sehingga layar bisa digeser ke samping.

| Kode | Masalah yang Ditemukan | Dampak | Solusi yang Diterapkan | File Terkait |
| --- | --- | --- | --- | --- |
| **O1** | Di halaman Detail Proyek, kata atau tautan URL yang sangat panjang tanpa spasi membuat seluruh halaman melebar keluar layar di HP dan tablet. | Tinggi | Menambahkan class `.text-safe` (`overflow-wrap: anywhere`) pada judul, tujuan, latar belakang, dan daftar fitur agar teks panjang otomatis turun ke baris berikutnya. | `main.css`, `ProjectDetailView.vue` |
| **O2** | Baris tombol filter kategori di Showcase berpotensi mendorong lebar layout di layar tablet karena item *flex* tidak diberi batas susut (`min-w-0`). | Sedang | Menambahkan `min-w-0 flex-1` pada komponen `ProjectFilter` di `ProjectsView.vue`. | `ProjectsView.vue` |
| **O3** | Class `scrollbar-none` sudah ditulis di kode untuk menyembunyikan batang geser abu-abu, tetapi belum didefinisikan di CSS (Tailwind v3 tidak menyediakannya secara bawaan). | Rendah | Menambahkan aturan CSS `.scrollbar-none` di `main.css` agar strip filter, breadcrumb, dan galeri tetap bisa di-scroll tanpa garis scrollbar yang mengganggu. | `main.css` |

### 3.2 Masalah Teks Terpotong (*Truncation*)

| Kode | Masalah yang Ditemukan | Dampak | Solusi yang Diterapkan | File Terkait |
| --- | --- | --- | --- | --- |
| **T1** | Pada daftar **Kontak Anggota**, nama dan peran terpotong menjadi beberapa huruf saja karena berbagi ruang dengan 3 tombol (Email, GH, LI) dalam satu baris kaku. | Tinggi | Baris dibuat fleksibel (`flex-wrap`): nama & peran boleh turun hingga 2 baris, dan tombol kontak otomatis pindah ke baris bawah jika layar sempit. | `ContactView.vue` |
| **T2** | Judul proyek di kartu hanya dibatasi 1 baris (`line-clamp-1`), sehingga judul panjang seperti *"Dashboard OBE - Outcome-Based Education"* terpotong. | Sedang | Diperluas menjadi maksimal 2 baris (`line-clamp-2`) serta diberi atribut `title` agar judul lengkap muncul saat kursor diarahkan. | `ProjectCard.vue` |
| **T3** | Nama anggota di kartu halaman Tim dibatasi 1 baris sehingga nama panjang terpotong. | Sedang | Pembatasan baris dihapus agar nama lengkap anggota tampil utuh. | `MemberCard.vue` |
| **T4** | Teks petunjuk (*placeholder*) di kotak pencarian Beranda terpotong di layar HP karena tombol *"Telusuri Proyek"* terlalu lebar. | Sedang | Placeholder diringkas, teks tombol otomatis memendek menjadi *"Cari"* di layar HP (`< 640 px`), dan kolom input diberi `min-w-0`. | `HomeView.vue` |
| **T5** | Judul *"Proyek oleh {nama}"* dan link *"← Lihat Semua Anggota"* berimpitan di layar HP hingga terpecah 3 baris. | Sedang | Disusun bertumpuk ke bawah di layar HP dan kembali sejajar ke samping di layar lebih lebar (`≥ 640 px`). | `MemberDetailView.vue` |
| **T6** | Baris kontributor (nama di kiri, peran di kanan) terjepit di layar HP. | Rendah | Diberi `flex-wrap` + `gap` agar peran turun rapi di bawah nama bila layar sempit. | `ProjectDetailView.vue` |
| **T7** | Badge kategori di pojok kanan gambar kartu proyek tidak dibatasi lebarnya jika nama kategori panjang. | Rendah | Dibatasi lebarnya di dalam kartu (`max-w-full` + `truncate` + `title`). | `ProjectCard.vue` |
| **T8** | Item terakhir pada *breadcrumb* terlalu lebar (`max-w-xs` = 320 px) untuk layar HP kecil (`360 px`). | Rendah | Diatur menjadi `max-w-[55vw]` pada layar HP + atribut `title` untuk judul lengkap. | `AppBreadcrumb.vue` |

> *Catatan:* Pemotongan 2 baris (`line-clamp-2`) pada ringkasan proyek di kartu dan bio singkat di kartu tim **sengaja dipertahankan** agar tinggi kartu tetap seragam; teks lengkapnya bisa dibaca di halaman detail masing-masing.

### 3.3 Masalah Umpan Balik & Kenyamanan Interaksi

| Kode | Masalah yang Ditemukan | Dampak | Solusi yang Diterapkan | File Terkait |
| --- | --- | --- | --- | --- |
| **F1** | Aturan CSS global mematikan seluruh garis fokus (`outline: none !important`), sehingga pengguna yang bernavigasi memakai tombol `Tab` di keyboard tidak tahu posisi kursornya. | Tinggi | Garis fokus hanya disembunyikan saat klik mouse/tap (`:focus:not(:focus-visible)`), tetapi tetap menampilkan cincin fokus jelas `2 px` saat navigasi keyboard (`:focus-visible`). | `main.css`, seluruh komponen |
| **F2** | Aturan `:active { box-shadow: none !important }` ikut menghilangkan efek bayangan tombol utama saat ditekan. | Rendah | Aturan global tersebut dihapus bersamaan dengan perbaikan F1. | `main.css` |
| **F3** | Thumbnail galeri aktif memakai class `scale-102` yang tidak dikenal Tailwind sehingga tidak memberi efek, serta tombolnya belum punya label pembaca layar. | Sedang | Class tak terpakai dihapus dan tombol thumbnail diberi `aria-label` serta `aria-pressed` untuk aksesibilitas. | `ProjectDetailView.vue` |
| **F4** | Area sentuh tombol terlalu kecil di layar HP (paginasi `32 px`, chip filter `28 px`, link GH/LI `16 px`), di bawah ukuran nyaman jari (`±40–44 px`). | Sedang | Padding tombol diperbesar (`40 px` untuk paginasi, `py-2` untuk filter, area klik Email/GH/LI diperlebar). | `ProjectsView.vue`, `ProjectFilter.vue`, `MemberCard.vue`, `ContactView.vue` |
| **F5** | Di layar sentuh HP tidak ada efek *hover*, sehingga menekan kartu atau tombol terasa kurang responsif. | Sedang | Menambahkan efek tekan halus (`active:scale`) pada kartu, chip filter, paginasi, dan tombol kontak. | Beberapa komponen |
| **F6** | Menu hamburger mobile tetap terbuka ketika pengguna berpindah halaman lewat tombol *Back* browser. | Sedang | Menambahkan pemantau perubahan rute (`watch(() => route.fullPath)`) agar menu mobile otomatis tertutup saat halaman berpindah. | `AppNavbar.vue` |
| **F7** | Menu yang sedang aktif di drawer mobile hanya dibedakan dari ketebalan huruf. | Rendah | Menu aktif diberi latar sorotan dan atribut aksesibilitas `aria-current="page"` (baik di desktop maupun mobile). | `AppNavbar.vue` |
| **F8** | Kolom pencarian di Beranda tidak memberi tanda visual saat sedang diklik/diketik. | Rendah | Border kapsul pencarian dipertegas saat aktif (`focus-within`). | `HomeView.vue` |
| **F9** | Tombol *"Ulangi Permintaan"* pada kondisi error mengirim objek event klik sebagai parameter ke `fetchProjects`. | Rendah | Diperbaiki menjadi pemanggilan eksplisit `@retry="projectStore.fetchProjects()"`. | `ProjectsView.vue`, `MemberDetailView.vue` |

---

## 4. Peningkatan Lanjutan yang Sudah Diterapkan Setelah Audit Awal

Setelah audit Issue #11 digabungkan, beberapa penyempurnaan UX tambahan ikut diterapkan dan terverifikasi pada sistem saat ini:
- **Beranda Lebih Ringkas ([HomeView.vue](file:///home/satriafzl/WebPortofolio2/src/views/HomeView.vue))**: Menampilkan 3 proyek *Sorotan Proyek* secara acak tiap kali halaman dimuat dari 18 proyek live MockAPI, serta mengganti grid 6 kartu anggota yang sempat terpotong di Beranda menjadi satu blok ajakan (*CTA*) langsung menuju halaman **Tim Kami** (`/team`).
- **Filter Kategori Dinamis ([projects.js](file:///home/satriafzl/WebPortofolio2/src/stores/projects.js))**: Chip kategori di Showcase otomatis mengikuti kategori nyata yang ada di JSON MockAPI (tidak lagi menampilkan kategori kosong yang di-hardcode).
- **Detail Proyek Lengkap dengan Fallback Visual ([ProjectDetailView.vue](file:///home/satriafzl/WebPortofolio2/src/views/ProjectDetailView.vue))**: Menampilkan tujuan, latar belakang, fitur, tech stack, visual, serta kontributor asli dari API, dengan kotak placeholder editorial bila proyek belum memiliki gambar galeri.
- **Kartu & Gambar Anti-Drag**: Menambahkan `draggable="false"` dan `-webkit-user-drag: none` pada kartu serta gambar/tautan di dalamnya agar tidak ikut terseret saat pengguna mengklik atau menggeser layar.
- **Kontak Lebih Fokus ([ContactView.vue](file:///home/satriafzl/WebPortofolio2/src/views/ContactView.vue))**: Menghapus card *Kontak & Tautan Tim* yang duplikatif sehingga kolom kanan fokus pada **Kontak Anggota**.

---

## 5. Verifikasi & Catatan Tambahan

- **Uji Browser & Build Terbaru**: Terverifikasi berjalan baik pada Chromium (Selenium E2E `36/36 PASS`, termasuk pengujian viewport mobile `390 × 844` tanpa overflow horizontal) serta build produksi `npm run build` sukses tanpa error.
- **Kontras Warna**: Teks sekunder `text-ink-muted` (`#6B6B6B`) di atas latar putih memiliki rasio kontras sekitar `5.3:1`, sudah memenuhi standar keterbacaan WCAG AA untuk teks normal.
- **Rekomendasi Opsional**: Pengujian fisik langsung di Safari iOS (terutama pemutaran video latar Hero `autoplay muted playsinline`) disarankan bila aplikasi diuji di perangkat iPhone/iPad nyata.
