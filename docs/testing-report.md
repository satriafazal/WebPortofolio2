# Laporan & Panduan Pengujian Aplikasi — WebPortofolio2 (Kelompok 2)

Dokumen ini merangkum strategi pengujian, arsitektur *test suite*, daftar kasus uji (*test cases*), serta hasil eksekusi aktual untuk aplikasi **WebPortofolio2** (Kelompok 2 — UI Lanjut).

---

## 1. Gambaran Umum Strategi Pengujian (2 Layer)

Pengujian dibagi menjadi dua lapisan yang saling melengkapi agar pengecekan cepat di level kode tetap berjalan beriringan dengan pembuktian nyata di browser:

1. **Layer 1 — Unit & Component Test (`Vitest + Vue Test Utils`)**
   - Berjalan di lingkungan simulasi DOM (`jsdom`) melalui perintah `npm run test:unit`.
   - Fokus memverifikasi logika internal (*Pinia stores*, normalisasi data API, validasi filter) dan perilaku komponen UI terisolasi (`BaseButton`, `SearchBar`, `AppBreadcrumb`, `ProjectDetailView`).
2. **Layer 2 — End-to-End (E2E) Browser Test (`Selenium + Test Cases .xlsx`)**
   - Menggunakan dokumen kasus uji terstruktur pada [TestCase_WebKelompok2.xlsx](file:///home/satriafzl/WebPortofolio2/docs/TestCase_WebKelompok2.xlsx) (format 10 kolom: *Scenario ID, Case ID, Test Scenario, Type, Test Case, Pre Condition, Steps, Steps Description, Expected Result, Status*).
   - Dijalankan langsung di browser **Chromium** menggunakan skrip lokal `tests/selenium/run_selenium.py` terhadap server Vite dan data live MockAPI, lalu menyimpan bukti tangkapan layar (*screenshot*) per `Case ID` ke folder lokal `docs/evidence/`.
   - > **Catatan Repository:** Skrip runner Selenium (`tests/selenium/`) dan gambar bukti (`docs/evidence/`) sengaja dimasukkan ke `.gitignore` agar tetap berada di mesin lokal dan tidak ikut ter-push ke repository.

---

## 2. Ringkasan Hasil Pengujian Terbaru

| Jenis Pengujian | Tools / Framework | Cakupan | Hasil Aktual |
|---|---|---|---|
| **Unit & Component Test** | Vitest `v3.2.7`, `@vue/test-utils`, `jsdom`, Pinia | 9 file spec di `src/__tests__/` | **43 / 43 PASS** (`100%`) |
| **E2E Browser Test** | Selenium WebDriver (Chromium Headless) + `openpyxl` | 47 kasus uji (32 Positive, 15 Negative) di 7 sheet halaman | **47 / 47 PASS** (`100%`) |
| **Production Build** | Vite (`npm run build`) | Bundling seluruh modul Vue, Router, Pinia, Tailwind CSS | **Sukses** (0 error) |

---

## 3. Penjelasan Teknis Layer 1 (`Vitest + Vue Test Utils`)

### 3.1 Mengapa Menggunakan *Mocking* dan Isolasi State?
- **Isolasi State (`createPinia()` di `beforeEach`)**: Setiap skenario tes membuat instance Pinia baru agar perubahan data (seperti `searchQuery` atau `currentProject`) di satu tes tidak membocori tes berikutnya.
- **Stub / Mock `fetch` & `apiService`**:
  - Pada pengujian store (`projectStore.spec.js` dan `teamStore.spec.js`), `globalThis.fetch` diganti sementara menggunakan `vi.spyOn(globalThis, 'fetch')`. Dengan cara ini, fungsi di [api.js](file:///home/satriafzl/WebPortofolio2/src/services/api.js) tetap dieksekusi penuh (termasuk normalisasi tipe `id`, `leadMemberId`, array `techStack`/`features`/`gallery`, serta mekanisme *fallback* saat endpoint `/projects/:id` mengembalikan `404`), namun respons jaringannya konsisten dan tidak bergantung pada koneksi internet.
  - Pada pengujian view (`ProjectDetailView.spec.js`), method `apiService.getProjectById` dan `apiService.getTeamMembers` di-stub agar komponen bisa diuji cepat pada berbagai kondisi data (gambar galeri valid, galeri kosong `gallery: [""]`, maupun error `404`).

### 3.2 Rincian Skenario Unit & Component Test (`src/__tests__/`)

#### A. [BaseButton.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/BaseButton.spec.js) (5/5 PASS)
Menguji komponen tombol serbaguna [BaseButton.vue](file:///home/satriafzl/WebPortofolio2/src/components/common/BaseButton.vue):
1. **Render konten slot**: memastikan teks pada default slot (`Klik Saya`) dirender di dalam elemen `<button>`.
2. **Emit event `click` saat aktif**: klik tombol memicu event `click` tepat 1 kali.
3. **State `loading`**: menampilkan ikon spinner (`svg.animate-spin`), mengaktifkan `disabled`, dan memblokir event `click`.
4. **State `disabled`**: klik tombol yang nonaktif tidak memicu emit `click`.
5. **Mode tautan (`to`)**: ketika prop `to="/team"` diberikan, komponen dirender sebagai `<router-link>` (tag `<a>`) menuju rute terkait.

#### B. [SearchBar.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/SearchBar.spec.js) (3/3 PASS)
Menguji komponen pencarian [SearchBar.vue](file:///home/satriafzl/WebPortofolio2/src/components/common/SearchBar.vue):
1. **Atribut input**: menampilkan `placeholder` dan `aria-label` sesuai prop.
2. **Two-way binding (`v-model`)**: mengetikkan kata (`Laravel`) memicu event `update:modelValue` dengan nilai tersebut.
3. **Tombol clear (`×`) kondisional**: tombol clear dipastikan **tidak muncul** saat `modelValue` kosong, baru muncul ketika input berisi teks (`WattCare`), dan saat diklik memicu `update:modelValue('')` sekaligus event `clear`.

#### C. [projectStore.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/projectStore.spec.js) (7/7 PASS)
Menguji store [projects.js](file:///home/satriafzl/WebPortofolio2/src/stores/projects.js) menggunakan *fixture* yang selaras dengan skema data MockAPI saat ini:
1. **Inisialisasi state default**: seluruh state awal bersih (`projects: []`, `selectedCategory: 'All'`, `categories: ['All']`, dll.).
2. **Fetch & kategori dinamis**: `fetchProjects()` mengisi daftar proyek dan getter `categories` otomatis mengekstrak kategori unik secara *case-insensitive* + `.trim()` (selalu diawali `'All'`).
3. **Auto-reset kategori**: jika `selectedCategory` sebelumnya tidak ada pada daftar kategori terbaru dari API setelah `fetchProjects()`, nilai `selectedCategory` otomatis kembali ke `'All'`.
4. **Filter gabungan & reset**: menguji filter `selectedCategory`, pencarian `searchQuery` (`PAKAR-AIR`), filter `selectedMemberId`, lalu `resetFilters()`.
5. **Deteksi hasil kosong (`isEmpty`)**: kata kunci tanpa kecocokan menghasilkan `filteredProjects` kosong dan `isEmpty === true`.
6. **Detail proyek (`fetchProjectById`)**: menguji fallback pencarian dari list `/projects` ketika `/projects/:id` merespons `404`, serta pengisian `detailError` bila ID (`999`) memang tidak ada.
7. **Simulasi error jaringan**: saat `apiService.setSimulateError(true)`, baik `fetchProjects()` maupun `fetchProjectById()` mengisi state `error`/`detailError` tanpa memunculkan *unhandled exception*.

#### D. [teamStore.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/teamStore.spec.js) (4/4 PASS)
Menguji store [team.js](file:///home/satriafzl/WebPortofolio2/src/stores/team.js):
1. **Fetch anggota & getter `getMemberById`**: memuat daftar anggota dan mencocokkan ID baik tipe number maupun string.
2. **Mekanisme cache (`force: true`)**: pemanggilan kedua `fetchMembers()` menggunakan cache yang sudah ada (tidak menembak `fetch` ulang), kecuali `{ force: true }` dikirim.
3. **Detail anggota (`fetchMemberById`)**: mengambil detail anggota valid serta menangani anggota tidak ditemukan (`404`).
4. **Penanganan error simulasi**: mengosongkan `members` dan mengisi `error` saat API gagal.

#### E. [AppBreadcrumb.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/AppBreadcrumb.spec.js) (4/4 PASS)
Menguji komponen navigasi breadcrumb [AppBreadcrumb.vue](file:///home/satriafzl/WebPortofolio2/src/components/layout/AppBreadcrumb.vue) dengan `Vue Router` (*memory history*):
1. **Tersembunyi di Beranda (`/`)**: bar breadcrumb tidak dirender di halaman awal.
2. **Alur Showcase**: `/projects/1?from=projects` menampilkan `Overview / Showcase Proyek / Dashboard OBE - Outcome-Based Education` dengan tautan ke `/` dan `/projects`.
3. **Alur Tim**: `/projects/1?from=team&member=1` menampilkan `Overview / Tim Kami / Satria Faza Lutfian / Dashboard OBE - Outcome-Based Education` dengan tautan ke `/`, `/team`, dan `/team/1`.
4. **Alur langsung dari Beranda**: `/projects/1?from=home` menampilkan `Overview / Dashboard OBE - Outcome-Based Education`.

#### F. [ProjectDetailView.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/ProjectDetailView.spec.js) (3/3 PASS)
Menguji halaman [ProjectDetailView.vue](file:///home/satriafzl/WebPortofolio2/src/views/ProjectDetailView.vue):
1. **Kelengkapan konten dari API**: memastikan **Tujuan Proyek** (`summary`), **Latar Belakang** (`description`), **Fitur Utama**, **Tech Stack**, gambar **Visual** utama, dan **Kontributor** (dengan tautan `/team/:id`) tampil lengkap.
2. **Fallback visual saat gambar kosong**: ketika `thumbnail: ""` dan `gallery: [""]`, halaman tidak merender tag `<img>` rusak melainkan menampilkan placeholder editorial (`Pratinjau visual proyek belum tersedia`) serta tombol kembali kontekstual ke profil anggota.
3. **State Error 404**: saat ID proyek tidak ditemukan (`999`), komponen `StateError` menampilkan judul `Proyek Tidak Ditemukan`.

#### G. [apiService.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/apiService.spec.js) (7/7 PASS)
Menguji `apiService` pada [api.js](file:///home/satriafzl/WebPortofolio2/src/services/api.js):
1. **Pengiriman `POST /messages` sukses (`201`)**: memastikan payload dikirim ke endpoint `/messages` dan mengembalikan data record tersimpan dari MockAPI.
2. **Validasi `400`**: melempar error terstruktur bila field wajib (`name`, `email`, `message`) kosong.
3. **Penanganan `404`**: melempar error informatif jika resource `/messages` belum aktif.
4. **Simulasi `500`**: menghormati `apiService.setSimulateError(true)` dengan error status `500`.
5. **Pesan error jaringan offline**: mengubah error `TypeError` saat koneksi terputus menjadi pesan ramah pengguna dengan status `0`.
6. **Operasi `POST`, `PUT`, `DELETE` proyek & anggota tim**: memverifikasi seluruh method CRUD mengarah ke endpoint `/projects` dan `/team` dengan header serta status respon yang sesuai.
7. **Resolusi ID custom MockAPI**: memastikan record baru dari MockAPI tetap resolves ID secara akurat (`id` diprioritaskan, fallback ke kolom Object ID custom seperti `team`), tidak tertukar dengan field teks `message`, serta menolak ID `undefined`.

#### H. [teamCrud.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/teamCrud.spec.js) (8/8 PASS)
Menguji alur otentikasi dan panel CRUD internal ([LoginView.vue](file:///home/satriafzl/WebPortofolio2/src/views/LoginView.vue), [TeamCrudView.vue](file:///home/satriafzl/WebPortofolio2/src/views/TeamCrudView.vue), dan [App.vue](file:///home/satriafzl/WebPortofolio2/src/App.vue)):
1. **Route guard `/teamcrud`**: akses tanpa sesi login otomatis diarahkan ke `/login?redirect=/teamcrud`.
2. **Login valid & redirect**: mengisi username dan kata sandi valid menyimpan sesi di `localStorage` dan masuk ke `/teamcrud`.
3. **Create & Delete proyek**: menambah proyek baru lewat modal (`POST`), menampilkan pop-up feedback natural, lalu menghapusnya melalui dialog konfirmasi (`DELETE`).
4. **Mode layout standalone**: memastikan route `/login` dan `/teamcrud` tidak merender `AppNavbar`, `AppBreadcrumb`, dan `AppFooter` publik, sementara `/` tetap merendernya.
5. **SearchBar & pill filter `Project by`**: memastikan filter anggota dan pencarian menyaring daftar proyek secara reaktif.
6. **Penghapusan anggota tanpa bentrok ID**: menghapus anggota baru dengan kunci custom MockAPI tanpa ikut menghapus anggota lama `#1`.
7. **Auto-dismiss pop-up feedback**: memastikan floating pop-up countdown (`4s`) otomatis tertutup setelah durasi timer berakhir.
8. **Paginasi 6 item & sticky tab bar**: menguji pembagian 8 proyek menjadi 2 halaman (`Halaman 1 dari 2` -> `Halaman 2 dari 2`) dan keberadaan bar tab sticky.

#### I. [ContactView.spec.js](file:///home/satriafzl/WebPortofolio2/src/__tests__/ContactView.spec.js) (2/2 PASS)
Menguji notifikasi floating pop-up pada [ContactView.vue](file:///home/satriafzl/WebPortofolio2/src/views/ContactView.vue):
1. **Sukses kirim pesan**: menampilkan `ToastNotification` (`Pesan Terkirim`, nama, subjek, timer `4s`), mereset form, dan otomatis menghilang setelah timer habis.
2. **Gagal kirim pesan**: menampilkan toast error (`Gagal Mengirim Pesan`) saat pengiriman API gagal.

---

## 4. Penjelasan Teknis Layer 2 (`Selenium + TestCase_WebKelompok2.xlsx`)

Seluruh kasus uji E2E terdokumentasi di [TestCase_WebKelompok2.xlsx](file:///home/satriafzl/WebPortofolio2/docs/TestCase_WebKelompok2.xlsx) dengan susunan sheet:

| Sheet | Cakupan Halaman / Modul | Total Kasus | Positive | Negative | Status |
|---|---|---|---|---|---|
| `Page Beranda` | Hero, Quick Search, 3 Sorotan Proyek Acak, CTA Tim, Simulasi Error | 6 | 5 | 1 | **6/6 PASS** |
| `Page Showcase Proyek` | Grid 18 proyek, Filter Kategori Dinamis (`Web Application` & `Mobile Application`), SearchBar, Filter `?member=`, Paginasi 3 halaman, Empty & Error State | 7 | 5 | 2 | **7/7 PASS** |
| `Page Detail Proyek` | 6 komponen konten asli API, galeri thumbnail adaptif (`max-h-[75vh] object-contain`), sanitasi link kosong, fallback visual, navigasi kontributor, 404 | 6 | 5 | 1 | **6/6 PASS** |
| `Page Tim & Anggota` | 6 anggota Kelompok 2, detail profil `/team/1`, proyek anggota, 404 anggota, Error State | 5 | 3 | 2 | **5/5 PASS** |
| `Page Kontak` | Struktur tanpa card Tautan Tim, kirim pesan nyata ke MockAPI `/messages` dengan floating pop-up toast berbatas waktu, subjek default opsional, validasi kosong/nama < 2 char/email/pesan < 10 char, Error API 500 | 8 | 3 | 5 | **8/8 PASS** |
| `Navigasi & Breadcrumb` | Breadcrumb transparan blur (`backdrop-blur-md`) 2 alur utama, Dark/Light mode toggle, Card anti-drag (`draggable="false"`), Responsif mobile (`390x844`), 404 NotFound | 6 | 5 | 1 | **6/6 PASS** |
| `Page Login & Admin CRUD` | Route guard `/teamcrud`, validasi `/login` + toggle password, mode standalone, SearchBar, pill filter `Project by`, Paginasi 6 item, sticky tab bar, CRUD Proyek & Anggota (`POST`/`PUT`/`DELETE`), hapus Pesan Masuk, floating pop-up countdown tengah atas, & responsif mobile `390x844` | 9 | 6 | 3 | **9/9 PASS** |
| **Total** | Seluruh halaman (`Master Semua Kasus Uji` + `Ringkasan & Metrik`) | **47** | **32** | **15** | **47/47 PASS** |

*(Setiap kasus uji memiliki bukti screenshot otomatis di folder lokal `docs/evidence/<Case_ID>.png`.)*

---

## 5. Cara Menjalankan Pengujian Secara Lokal

### Menjalankan Unit & Component Test (Vitest)
```bash
npm run test:unit
```

### Menjalankan E2E Browser Test + Update Status `.xlsx` (Lokal)
Pastikan Python `selenium` dan `openpyxl` sudah terpasang (`pip install selenium openpyxl`), lalu jalankan:
```bash
python3 tests/selenium/run_selenium.py
```
Skrip tersebut otomatis menyalakan Vite dev server lokal sementara, menjalankan seluruh 47 skenario di Chromium headless, menyimpan screenshot ke `docs/evidence/`, memperbarui kolom `Status` di `docs/TestCase_WebKelompok2.xlsx`, dan menutup server kembali.

### Memeriksa Build Produksi
```bash
npm run build
```
