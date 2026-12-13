# Laporan Pengujian Aplikasi — WebPortofolio2 (Kelompok 2)

Laporan daftar *test case* dan hasil eksekusi pengujian unit (*unit testing*) untuk Issue **#10** pada branch `khansa`.

---

## 1. Ringkasan Eksekusi Pengujian

| Item | Detail |
|---|---|
| **Tanggal Uji** | 14 Desember 2026 |
| **Branch** | `khansa` |
| **Perintah Uji** | `npm run test:unit` (`vitest run`) |
| **Framework & Environment** | Vitest `v3.2.7`, `@vue/test-utils`, `jsdom`, Pinia |
| **Total File Test** | 3 file (`3 passed`) |
| **Total Test Case Otomatis** | 14 skenario (`14 passed`, `0 failed`) |
| **Tingkat Kelulusan (Pass Rate)** | **100% PASS** |
| **Durasi Total Eksekusi** | `13.99s` (`tests 1.61s`) |

---

## 2. Penyesuaian Test terhadap Data MockAPI Saat Ini

File `src/__tests__/projectStore.spec.js` disesuaikan dari acuan awal agar selaras dengan skema data MockAPI `WebPortofolio2` (`docs/api-contract.md`) dan implementasi `src/stores/projects.js`:

1. **Kategori & Judul Proyek Sesuai MockAPI:** Mengganti kategori acuan lama (`Web Application`) dan kata kunci (`WattCare`) menjadi kategori aktual (`Web Application & Analytics Dashboard`) serta judul proyek dari data MockAPI (`Dashboard OBE - Outcome-Based Education`).
2. **Data 18 Proyek & 6 Anggota Asli:** Fixture MockAPI di `projectStore.spec.js` memuat 18 item proyek lintas 6 anggota Kelompok 2 (**Satria Faza Lutfian**, **Fahri**, **Dimas**, **Hakam**, **Alizha**, dan **Khansa**).
3. **Mocking `globalThis.fetch` yang Deterministik:** Pemanggilan HTTP pada `apiService.getProjects()` di-stub menggunakan `vi.spyOn(globalThis, 'fetch')` sehingga seluruh alur store → `apiService` → normalisasi data → getter Pinia teruji secara konsisten baik secara offline maupun online.
4. **Cakupan Filter & Simulasi Error:** Menambahkan pengujian getter dinamis `categories`, filter `selectedMemberId`, `resetFilters()`, dan mode simulasi error (`apiService.setSimulateError(true)`).

---

## 3. Hasil Uji Unit Test Otomatis (`npm run test:unit`)

### 3.1 `src/__tests__/BaseButton.spec.js` (4/4 PASS — `161ms`)

| ID | Nama Test Case | Deskripsi & Ekspektasi | Status |
|---|---|---|---|
| `UT-BTN-01` | `renders slot content correctly` | Konten slot default (`Klik Saya`) dirender di dalam tombol. | **PASS** |
| `UT-BTN-02` | `emits click event when clicked` | Event `click` terpicu tepat 1 kali saat tombol diklik dalam kondisi aktif. | **PASS** |
| `UT-BTN-03` | `renders loading spinner when loading is true` | Saat prop `loading: true`, ikon spinner (`svg.animate-spin`) tampil dan atribut `disabled` aktif. | **PASS** |
| `UT-BTN-04` | `does not emit click when disabled` | Saat prop `disabled: true`, klik tidak memicu emit event `click`. | **PASS** |

### 3.2 `src/__tests__/SearchBar.spec.js` (3/3 PASS — `131ms`)

| ID | Nama Test Case | Deskripsi & Ekspektasi | Status |
|---|---|---|---|
| `UT-SRC-01` | `renders input with correct placeholder` | Elemen `<input>` menampilkan prop `placeholder` (`Cari proyek...`) sesuai nilai yang diberikan. | **PASS** |
| `UT-SRC-02` | `emits update:modelValue on typing` | Mengubah nilai input (`Vue 3`) memicu event `update:modelValue` dengan payload `['Vue 3']`. | **PASS** |
| `UT-SRC-03` | `shows clear button only when modelValue is present and emits clear` | Tombol clear muncul saat `modelValue` terisi (`IoT`), dan saat diklik memicu `update:modelValue` (`['']`) serta event `clear`. | **PASS** |

### 3.3 `src/__tests__/projectStore.spec.js` (7/7 PASS — `1323ms`)

| ID | Nama Test Case | Deskripsi & Ekspektasi | Status |
|---|---|---|---|
| `UT-STR-01` | `initializes with default values` | State awal `useProjectStore` bernilai default (`projects: []`, `loading: false`, `error: null`, `searchQuery: ''`, `selectedCategory: 'All'`, `selectedMemberId: null`, `categories: ['All']`). | **PASS** |
| `UT-STR-02` | `fetches projects from mock API successfully` | `fetchProjects()` mengambil 18 proyek melalui `apiService.getProjects()`, `loading` kembali `false`, `error` tetap `null`, dan getter `categories` terisi dinamis. | **PASS** |
| `UT-STR-03` | `filters projects by category correctly` | `setSelectedCategory('Web Application & Analytics Dashboard')` hanya mengembalikan proyek dengan kategori yang sesuai. | **PASS** |
| `UT-STR-04` | `filters projects by search keyword` | `setSearchQuery('Dashboard OBE')` memfilter daftar proyek sesuai judul yang mengandung kata kunci tersebut. | **PASS** |
| `UT-STR-05` | `filters projects by leadMemberId and resets filters` | `setSelectedMemberId(6)` hanya menampilkan proyek milik anggota ID 6 (Khansa), dan `resetFilters()` mengembalikan seluruh 18 proyek serta mereset filter. | **PASS** |
| `UT-STR-06` | `computes isEmpty correctly when no matches found` | Kata kunci yang tidak cocok (`NonExistentKeywordXYZ123`) menghasilkan `filteredProjects.length === 0` dan `isEmpty === true`. | **PASS** |
| `UT-STR-07` | `handles simulated API error gracefully` | Ketika `apiService.setSimulateError(true)`, `fetchProjects()` mengosongkan `projects`, mengisi pesan `error`, menghentikan `loading`, dan menjaga `isEmpty === false`. | **PASS** |

---

## 4. Daftar Test Case Fungsional Aplikasi (Referensi Uji Fitur)

Daftar skenario fungsional utama berdasarkan komponen dan halaman yang diimplementasikan di `src/views/` serta `src/services/api.js`:

| ID | Modul / Halaman | Skenario Uji | Hasil yang Diharapkan | Cakupan Verifikasi |
|---|---|---|---|---|
| `FT-01` | Beranda (`/`) | Buka halaman beranda dan gunakan *Quick Search* | Identitas Kelompok 2, sorotan proyek dari API, daftar 6 anggota tim tampil, dan submit pencarian mengarahkan ke `/projects`. | Terintegrasi di `HomeView.vue` |
| `FT-02` | Showcase Proyek (`/projects`) | Filter kategori & pencarian kata kunci | Daftar proyek diperbarui reaktif sesuai `SearchBar`, `ProjectFilter`, dan paginasi 6 item per halaman; tombol reset mengembalikan semua proyek. | Logika store teruji di `UT-STR-03`–`06` & `UT-SRC-01`–`03` |
| `FT-03` | Detail Proyek (`/projects/:id`) | Buka detail proyek dari beranda/showcase/profil anggota | Judul, galeri, fitur utama, *tech stack*, kontributor, dan *breadcrumb* kontekstual (`AppBreadcrumb.vue`) tampil sesuai asal navigasi. | Terintegrasi di `ProjectDetailView.vue` |
| `FT-04` | Profil Tim (`/team` & `/team/:id`) | Lihat daftar 6 anggota dan buka detail profil | Keenam anggota (Satria, Fahri, Dimas, Hakam, Alizha, Khansa) tampil dengan keahlian dan daftar proyek yang dipimpin. | Terintegrasi di `TeamView.vue` & `MemberDetailView.vue` |
| `FT-05` | Kontak (`/contact`) | Validasi form kosong / email tidak valid & kirim pesan valid | Pesan error tampil per kolom saat input invalid; pengisian valid memanggil `apiService.submitContact()` dan membuka modal konfirmasi (`BaseModal.vue`). | Terintegrasi di `ContactView.vue` |
| `FT-06` | Penanganan Error API | Aktifkan `apiService.setSimulateError(true)` | Komponen `StateError.vue` tampil dan tombol coba lagi memicu pemanggilan ulang data. | Logika error store teruji di `UT-STR-07` |

---

## 5. Output Ringkas Vitest

```text
 ✓ src/__tests__/SearchBar.spec.js (3 tests) 131ms
 ✓ src/__tests__/BaseButton.spec.js (4 tests) 161ms
 ✓ src/__tests__/projectStore.spec.js (7 tests) 1323ms

 Test Files  3 passed (3)
      Tests  14 passed (14)
```

Untuk menjalankan ulang pengujian unit secara lokal:

```bash
npm run test:unit
```
