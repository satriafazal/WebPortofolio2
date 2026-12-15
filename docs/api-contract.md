# API Contract Documentation — WebPortofolio2 (Kelompok 2)

Dokumentasi kontrak REST API dan *service layer* frontend ([src/services/api.js](../src/services/api.js)) untuk aplikasi **WebPortofolio2** (Kelompok 2 — UI Lanjut).

---

## 1. Base URL & Konfigurasi Environment

Konfigurasi URL dasar API diatur melalui variabel environment `VITE_MOCKAPI_URL` (lihat [.env.example](../.env.example)):

```env
VITE_MOCKAPI_URL=https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1
# Opsional bila resource /messages berada di project MockAPI terpisah
VITE_MOCKAPI_MESSAGES_URL=
```

| Environment | Base URL | Keterangan |
|---|---|---|
| **MockAPI (Live Cloud)** | `https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1` | Default fallback di `src/services/api.js` |
| **SQLite Local (Opsional)** | `http://localhost:3001/api` | Server backend lokal (jika dijalankan) |

> **Catatan Normalisasi URL:** `src/services/api.js` otomatis menghapus trailing `/:endpoint` maupun `/` di akhir `VITE_MOCKAPI_URL`.

---

## 2. Ringkasan Endpoint & Status Verifikasi Live MockAPI

Hasil verifikasi langsung terhadap `https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1`:

| Method | Path HTTP | Fungsi di `apiService` | Status Live MockAPI | Catatan Implementasi |
|---|---|---|---|---|
| `GET` | `/projects` | `getProjects({ search, category, memberId })` | `200 OK` (18 item) | Filtering `search`, `category`, dan `memberId` dilakukan di client-side pada `apiService`. |
| `GET` | `/projects/:id` | `getProjectById(id)` | `404 Not Found` (`"Not found"`) | `apiService` mencoba `GET /projects/:id`; jika non-2xx, otomatis fallback mencari dari `GET /projects`. |
| `GET` | *(client-side)* | `getFeaturedProjects()` | `200 OK` (via `/projects`) | Memfilter `featured === true` (fallback 3 item pertama jika kosong). |
| `GET` | `/team` | `getTeamMembers()` | `200 OK` (6 item) | Mengembalikan daftar 6 anggota tim dan menormalisasi `id` serta `skills`. |
| `GET` | *(client-side)* | `getTeamMemberById(id)` | `200 OK` (via `/team`) | Mengambil list dari `GET /team` lalu mencocokkan `Number(m.id) === Number(id)` (karena `GET /team/:id` mengembalikan `404`). |
| `POST` | `/messages` | `submitContact(formData)` | Menunggu setup resource `/messages` | `apiService` memvalidasi field wajib (`name`, `email`, `message`), mengirim `POST` ke `VITE_MOCKAPI_MESSAGES_URL` (atau `VITE_MOCKAPI_URL/messages`), mengecek `response.ok`, lalu mengembalikan respons `201` beserta record tersimpan. |

---

## 3. Detail Endpoint & Contoh Request-Response

### 3.1 `GET /projects` — Daftar Proyek Portofolio

Mengambil seluruh daftar proyek dari MockAPI beserta normalisasi tipe data (`id`, `leadMemberId`, `techStack`, `features`, `gallery`, `contributors`, `featured`).

#### HTTP Request

```http
GET /api/v1/projects HTTP/1.1
Host: 6b05bbbbdb01cf463608ffe1.mockapi.io
Accept: application/json
```

**Contoh `curl`:**

```bash
curl -X GET "https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1/projects" \
  -H "Accept: application/json"
```

**Parameter Opsional di `apiService.getProjects({ search, category, memberId })`:**

| Parameter | Tipe | Default | Deskripsi |
|---|---|---|---|
| `search` | `string` | `''` | Mencocokkan `title`, `summary`, `techStack`, atau `leadMemberName` (case-insensitive). |
| `category` | `string` | `''` | Filter kategori persis (diabaikan jika kosong atau `'All'`). |
| `memberId` | `number \| null` | `null` | Filter proyek berdasarkan `leadMemberId`. |

#### HTTP Response (`200 OK` dari MockAPI)

```json
[
  {
    "id": 1,
    "title": "Dashboard OBE - Outcome-Based Education",
    "slug": "dashboard-obe",
    "category": "Web Application & Analytics Dashboard",
    "summary": "Dashboard analitik untuk memantau ketercapaian Course Learning Outcomes (CLO) dan Program Learning Outcomes (PLO) pada program studi berbasis Outcome-Based Education.",
    "description": "Dashboard OBE dikembangkan untuk membantu program studi memantau dan mengevaluasi ketercapaian pembelajaran berbasis data...",
    "features": [
      "Autentikasi dan pengaturan hak akses untuk Super Admin/Kaprodi, Admin Akademik, dan Dosen",
      "Pengelolaan data mata kuliah, CLO, PLO, dan Course Offering"
    ],
    "techStack": [
      "React 19",
      "TypeScript",
      "Vite",
      "Laravel 12",
      "PostgreSQL 16"
    ],
    "thumbnail": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80"
    ],
    "leadMemberId": 1,
    "leadMemberName": "Satria Faza Lutfian",
    "contributors": [
      {
        "name": "Satria Faza Lutfian",
        "role": "Full-Stack Developer"
      }
    ],
    "liveUrl": "https://github.com/satriafazal?tab=repositories",
    "githubUrl": "https://github.com/satriafazal?tab=repositories",
    "status": "Staging / UAT",
    "featured": true
  }
]
```

#### Return Object `apiService.getProjects()`

```json
{
  "status": 200,
  "total": 18,
  "data": [ ... ],
  "source": "https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1",
  "timestamp": "2026-12-09T11:30:00.000Z"
}
```

---

### 3.2 `GET /projects/:id` — Detail Proyek Berdasarkan ID

Mengambil detail satu proyek. Jika `GET /projects/:id` mengembalikan HTTP non-2xx (seperti `404` pada konfigurasi MockAPI saat ini), `apiService.getProjectById(id)` melakukan *fallback* pencarian pada hasil `GET /projects`.

#### HTTP Request

```http
GET /api/v1/projects/1 HTTP/1.1
Host: 6b05bbbbdb01cf463608ffe1.mockapi.io
Accept: application/json
```

**Contoh `curl`:**

```bash
curl -X GET "https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1/projects/1" \
  -H "Accept: application/json"
```

#### Response Sukses (`apiService.getProjectById(1)`)

```json
{
  "status": 200,
  "data": {
    "id": 1,
    "title": "Dashboard OBE - Outcome-Based Education",
    "slug": "dashboard-obe",
    "category": "Web Application & Analytics Dashboard",
    "summary": "Dashboard analitik untuk memantau ketercapaian Course Learning Outcomes (CLO) dan Program Learning Outcomes (PLO) pada program studi berbasis Outcome-Based Education.",
    "description": "...",
    "features": ["..."],
    "techStack": ["React 19", "TypeScript", "Vite", "Laravel 12", "PostgreSQL 16"],
    "thumbnail": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    "gallery": ["..."],
    "leadMemberId": 1,
    "leadMemberName": "Satria Faza Lutfian",
    "contributors": [
      {
        "name": "Satria Faza Lutfian",
        "role": "Full-Stack Developer"
      }
    ],
    "liveUrl": "https://github.com/satriafazal?tab=repositories",
    "githubUrl": "https://github.com/satriafazal?tab=repositories",
    "status": "Staging / UAT",
    "featured": true
  }
}
```

#### Response Error (`404 Not Found` jika ID tidak ada di array proyek)

```json
{
  "status": 404,
  "message": "Proyek dengan ID 999 tidak ditemukan di server API."
}
```

---

### 3.3 `GET /team` — Daftar Anggota Tim

Mengambil daftar 6 anggota Kelompok 2 (Satria, Fahri, Dimas, Hakam, Alizha, Khansa). Skema acuan lokal tersimpan di [mockapi-team.json](../mockapi-team.json).

#### HTTP Request

```http
GET /api/v1/team HTTP/1.1
Host: 6b05bbbbdb01cf463608ffe1.mockapi.io
Accept: application/json
```

**Contoh `curl`:**

```bash
curl -X GET "https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1/team" \
  -H "Accept: application/json"
```

#### HTTP Response (`200 OK`)

```json
[
  {
    "id": 1,
    "name": "Satria Faza Lutfian",
    "role": "Mahasiswa Sistem Informasi | Full-Stack Developer",
    "bio": "Mahasiswa Program Studi Sistem Informasi Telkom University Kampus Jakarta yang berfokus pada pengembangan aplikasi web dari frontend hingga backend...",
    "avatar": "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&s=400",
    "skills": [
      "React",
      "TypeScript",
      "Vite",
      "Laravel",
      "PHP",
      "PostgreSQL",
      "REST API"
    ],
    "github": "https://github.com/satriafazal",
    "linkedin": "https://www.linkedin.com/search/results/people/?keywords=Satria%20Faza%20Lutfian",
    "email": "satria.faza.lutfian@example.com",
    "contribution": "Mengembangkan fitur aplikasi web, mengintegrasikan frontend dengan backend dan database, membangun API, serta mengolah dan menyajikan data sesuai kebutuhan sistem."
  },
  {
    "id": 2,
    "name": "Fahri",
    "role": "Mahasiswa Sistem Informasi | Backend & API Integration",
    "bio": "Anggota Kelompok 2 Program Studi Sistem Informasi yang berfokus pada integrasi REST API, pengelolaan data JSON MockAPI, dan dokumentasi kontrak endpoint aplikasi web.",
    "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    "skills": ["REST API", "MockAPI", "JSON", "Vue 3", "Node.js", "API Documentation"],
    "github": "https://github.com",
    "linkedin": "https://linkedin.com",
    "email": "fahri@kelompok2.dev",
    "contribution": "Menyiapkan integrasi endpoint MockAPI, menyusun kontrak API, serta mendokumentasikan skema request-response."
  }
]
```

#### Return Object `apiService.getTeamMembers()`

```json
{
  "status": 200,
  "total": 6,
  "data": [ ... ],
  "source": "https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1"
}
```

---

### 3.4 `GET /team/:id` — Detail Profil Anggota

Di `apiService.getTeamMemberById(id)`, pencarian dilakukan dengan memanggil `getTeamMembers()` lalu mencocokkan `Number(m.id) === Number(id)` (untuk menghindari `404` pada direct endpoint `/team/:id` di MockAPI).

#### Pemanggilan Service

```js
const res = await apiService.getTeamMemberById(2)
```

#### Response Sukses

```json
{
  "status": 200,
  "data": {
    "id": 2,
    "name": "Fahri",
    "role": "Mahasiswa Sistem Informasi | Backend & API Integration",
    "bio": "Anggota Kelompok 2 Program Studi Sistem Informasi yang berfokus pada integrasi REST API, pengelolaan data JSON MockAPI, dan dokumentasi kontrak endpoint aplikasi web.",
    "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    "skills": ["REST API", "MockAPI", "JSON", "Vue 3", "Node.js", "API Documentation"],
    "github": "https://github.com",
    "linkedin": "https://linkedin.com",
    "email": "fahri@kelompok2.dev",
    "contribution": "Menyiapkan integrasi endpoint MockAPI, menyusun kontrak API, serta mendokumentasikan skema request-response."
  }
}
```

#### Response Error (`404 Not Found`)

```json
{
  "status": 404,
  "message": "Anggota dengan ID 99 tidak ditemukan di server API."
}
```

---

### 3.5 `POST /messages` — Pengiriman Pesan Kontak

Mengirim pesan dari halaman `/contact` melalui `apiService.submitContact(formData)`.

#### HTTP Request

```http
POST /api/v1/messages HTTP/1.1
Host: 6b05bbbbdb01cf463608ffe1.mockapi.io
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "subject": "Kolaborasi Proyek Web",
  "message": "Halo Kelompok 2, kami tertarik berdiskusi mengenai proyek portofolio.",
  "submittedAt": "2026-12-09T11:30:00.000Z"
}
```

**Field Validasi (`apiService.submitContact`):**

| Field | Wajib | Keterangan |
|---|---|---|
| `name` | Ya | Nama pengirim pesan |
| `email` | Ya | Alamat email pengirim |
| `message` | Ya | Isi pesan |
| *(field tambahan, mis. `subject`)* | Tidak | Ikut diteruskan di payload jika disediakan |

**Contoh `curl`:**

```bash
curl -X POST "https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1/messages" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "subject": "Kolaborasi Proyek Web",
    "message": "Halo Kelompok 2, kami tertarik berdiskusi mengenai proyek portofolio.",
    "submittedAt": "2026-12-09T11:30:00.000Z"
  }'
```

#### Return Object Sukses (`apiService.submitContact`)

```json
{
  "status": 201,
  "success": true,
  "message": "Terima kasih, Budi Santoso! Pesan Anda telah berhasil terkirim ke server API tim.",
  "receivedData": {
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "subject": "Kolaborasi Proyek Web",
    "message": "Halo Kelompok 2, kami tertarik berdiskusi mengenai proyek portofolio.",
    "submittedAt": "2026-12-09T11:30:00.000Z"
  }
}
```

#### Error Validasi (`400 Bad Request`)

Jika `name`, `email`, atau `message` kosong, `apiService.submitContact()` melempar `Error` dengan `err.status = 400`:

```text
Mohon lengkapi semua bidang yang wajib diisi.
```

---

## 4. Penanganan Error & Mode Simulasi Error (`simulate_api_error`)

`src/services/api.js` mendukung simulasi gangguan jaringan untuk pengujian *Error State* dan tombol *Retry* di UI melalui `localStorage` key `simulate_api_error`:

- `apiService.setSimulateError(true)` — mengaktifkan simulasi error (`500` / `503` pada method GET/POST).
- `apiService.setSimulateError(false)` — menonaktifkan simulasi error dan kembali memanggil REST API live.
- `apiService.isSimulatingError()` — memeriksa status mode simulasi error saat ini.

| Method | Status Error Simulasi | Pesan Error |
|---|---|---|
| `getProjects()` | `500` | `Gagal menghubungi server REST API (500 Internal Server Error). Silakan coba lagi.` |
| `getProjectById()` | `503` | `Koneksi API terputus (503 Service Unavailable).` |
| `getTeamMembers()` | `500` | `Gagal mengambil data profil tim dari REST API (500).` |
| `getTeamMemberById()` | *(Error)* | `Gagal memuat profil anggota dari API.` |
| `submitContact()` | `500` | `Pengiriman pesan gagal karena kendala server (500). Silakan coba lagi.` |
