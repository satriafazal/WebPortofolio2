import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectStore } from '@/stores/projects'
import { apiService } from '@/services/api'

const mockApiProjects = [
  {
    id: 1,
    title: 'Dashboard OBE - Outcome-Based Education',
    slug: 'dashboard-obe',
    category: 'Web Application & Analytics Dashboard',
    summary: 'Dashboard analitik untuk memantau ketercapaian Course Learning Outcomes (CLO) dan Program Learning Outcomes (PLO).',
    techStack: ['React 19', 'TypeScript', 'Vite', 'Laravel 12', 'PostgreSQL 16'],
    leadMemberId: 1,
    leadMemberName: 'Satria Faza Lutfian',
    featured: true
  },
  {
    id: 2,
    title: 'Portal Akademik Kampus',
    slug: 'portal-akademik-kampus',
    category: 'Web Application & Analytics Dashboard',
    summary: 'Sistem informasi akademik terpadu untuk pengelolaan jadwal kuliah dan nilai mahasiswa.',
    techStack: ['Vue 3', 'Pinia', 'Laravel', 'MySQL'],
    leadMemberId: 1,
    leadMemberName: 'Satria Faza Lutfian',
    featured: false
  },
  {
    id: 3,
    title: 'Sistem Manajemen Inventaris Lab',
    slug: 'inventaris-lab',
    category: 'Web Application & Analytics Dashboard',
    summary: 'Aplikasi pencatatan peminjaman perangkat laboratorium dan pelaporan stok.',
    techStack: ['Vue 3', 'Tailwind CSS', 'PostgreSQL'],
    leadMemberId: 1,
    leadMemberName: 'Satria Faza Lutfian',
    featured: false
  },
  {
    id: 4,
    title: 'REST API Gateway Layanan Mahasiswa',
    slug: 'api-gateway-mahasiswa',
    category: 'API & Backend Service',
    summary: 'Integrasi endpoint REST API dan dokumentasi kontrak data JSON untuk aplikasi web.',
    techStack: ['Node.js', 'Express', 'MockAPI', 'JSON'],
    leadMemberId: 2,
    leadMemberName: 'Fahri',
    featured: true
  },
  {
    id: 5,
    title: 'Layanan Sinkronisasi Data MockAPI',
    slug: 'sinkronisasi-mockapi',
    category: 'API & Backend Service',
    summary: 'Service layer modular untuk normalisasi payload API dan simulasi penanganan error jaringan.',
    techStack: ['JavaScript', 'REST API', 'Vitest'],
    leadMemberId: 2,
    leadMemberName: 'Fahri',
    featured: false
  },
  {
    id: 6,
    title: 'Monitoring Status Endpoint API',
    slug: 'monitoring-endpoint-api',
    category: 'API & Backend Service',
    summary: 'Pemantauan status respons HTTP dan validasi skema JSON antar endpoint layanan.',
    techStack: ['Node.js', 'REST API', 'Swagger'],
    leadMemberId: 2,
    leadMemberName: 'Fahri',
    featured: false
  },
  {
    id: 7,
    title: 'Design System Komponen Swiss Editorial',
    slug: 'design-system-swiss',
    category: 'UI/UX Design & Component System',
    summary: 'Pustaka komponen UI reusable berbasis Vue 3 dan Tailwind CSS dengan dukungan mode gelap.',
    techStack: ['Vue 3', 'Tailwind CSS', 'Figma'],
    leadMemberId: 3,
    leadMemberName: 'Dimas',
    featured: true
  },
  {
    id: 8,
    title: 'Katalog Showcase & Filter Proyek',
    slug: 'katalog-showcase-proyek',
    category: 'UI/UX Design & Component System',
    summary: 'Antarmuka pencarian cepat, filter kategori dinamis, dan paginasi daftar proyek.',
    techStack: ['Vue 3', 'Pinia', 'Tailwind CSS'],
    leadMemberId: 3,
    leadMemberName: 'Dimas',
    featured: false
  },
  {
    id: 9,
    title: 'Prototipe Mobile Banking Minimalis',
    slug: 'prototipe-mobile-banking',
    category: 'UI/UX Design & Component System',
    summary: 'Eksplorasi tata letak tipografi dan alur transaksi harian yang ringkas di perangkat seluler.',
    techStack: ['Figma', 'Design Tokens', 'Prototyping'],
    leadMemberId: 3,
    leadMemberName: 'Dimas',
    featured: false
  },
  {
    id: 10,
    title: 'Aplikasi Daftar Tugas Tim Kuliah',
    slug: 'daftar-tugas-tim',
    category: 'Frontend Web Application',
    summary: 'Aplikasi web pengelolaan pembagian tugas sprint dan progres harian kelompok.',
    techStack: ['Vue 3', 'Vite', 'Pinia'],
    leadMemberId: 4,
    leadMemberName: 'Hakam',
    featured: false
  },
  {
    id: 11,
    title: 'Halaman Profil & Direktori Anggota',
    slug: 'direktori-anggota',
    category: 'Frontend Web Application',
    summary: 'Tampilan direktori profil anggota lengkap dengan daftar keahlian dan riwayat kontribusi.',
    techStack: ['Vue 3', 'Vue Router', 'Tailwind CSS'],
    leadMemberId: 4,
    leadMemberName: 'Hakam',
    featured: false
  },
  {
    id: 12,
    title: 'Sistem Catatan Rapat Sprint',
    slug: 'catatan-rapat-sprint',
    category: 'Frontend Web Application',
    summary: 'Aplikasi web ringan untuk mendokumentasikan hasil diskusi dan tindak lanjut sprint.',
    techStack: ['Vue 3', 'LocalStorage', 'Tailwind CSS'],
    leadMemberId: 4,
    leadMemberName: 'Hakam',
    featured: false
  },
  {
    id: 13,
    title: 'Formulir Kontak & Validasi Real-Time',
    slug: 'formulir-kontak-validasi',
    category: 'Frontend Web Application',
    summary: 'Halaman komunikasi tim dengan validasi input, umpan balik aksesibilitas, dan modal konfirmasi.',
    techStack: ['Vue 3', 'Tailwind CSS', 'Vitest'],
    leadMemberId: 5,
    leadMemberName: 'Alizha',
    featured: false
  },
  {
    id: 14,
    title: 'Audit Responsivitas Antarmuka Mobile',
    slug: 'audit-responsivitas-mobile',
    category: 'UI/UX Design & Component System',
    summary: 'Evaluasi tata letak lintas ukuran layar desktop, tablet, dan ponsel.',
    techStack: ['Tailwind CSS', 'Chrome DevTools', 'UX Audit'],
    leadMemberId: 5,
    leadMemberName: 'Alizha',
    featured: false
  },
  {
    id: 15,
    title: 'Tracker Pengeluaran Harian Mahasiswa',
    slug: 'tracker-pengeluaran-harian',
    category: 'Mobile & Cross-Platform',
    summary: 'Pencatatan pemasukan dan pengeluaran bulanan dengan ringkasan kategori.',
    techStack: ['Vue 3', 'Pinia', 'Chart.js'],
    leadMemberId: 5,
    leadMemberName: 'Alizha',
    featured: false
  },
  {
    id: 16,
    title: 'Landing Page Portofolio Kelompok 2',
    slug: 'landing-page-kelompok-2',
    category: 'Frontend Web Application',
    summary: 'Halaman beranda dengan quick search proyek, sorotan karya unggulan, dan daftar anggota tim.',
    techStack: ['Vue 3', 'Vue Router', 'Tailwind CSS'],
    leadMemberId: 6,
    leadMemberName: 'Khansa',
    featured: false
  },
  {
    id: 17,
    title: 'Suite Unit Test Komponen & Store',
    slug: 'suite-unit-test',
    category: 'Quality Assurance & Testing',
    summary: 'Pengujian otomatis komponen UI dan state Pinia menggunakan Vitest dan Vue Test Utils.',
    techStack: ['Vitest', 'Vue Test Utils', 'JSDOM'],
    leadMemberId: 6,
    leadMemberName: 'Khansa',
    featured: false
  },
  {
    id: 18,
    title: 'Katalog Layanan Kampus Terpadu',
    slug: 'katalog-layanan-kampus',
    category: 'Mobile & Cross-Platform',
    summary: 'Direktori informasi layanan mahasiswa dan tautan administrasi akademik.',
    techStack: ['Vue 3', 'Vite', 'REST API'],
    leadMemberId: 6,
    leadMemberName: 'Khansa',
    featured: false
  }
]

describe('useProjectStore Pinia Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    apiService.setSimulateError(false)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => mockApiProjects
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('initializes with default values', () => {
    const store = useProjectStore()
    expect(store.projects).toEqual([])
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
    expect(store.searchQuery).toBe('')
    expect(store.selectedCategory).toBe('All')
    expect(store.selectedMemberId).toBeNull()
    expect(store.categories).toEqual(['All'])
  })

  it('fetches projects from mock API successfully', async () => {
    const store = useProjectStore()
    await store.fetchProjects()

    expect(store.projects.length).toBe(18)
    expect(store.totalProjectsCount).toBe(18)
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
    expect(store.categories).toContain('All')
    expect(store.categories).toContain('Web Application & Analytics Dashboard')
  })

  it('filters projects by category correctly', async () => {
    const store = useProjectStore()
    await store.fetchProjects()

    const targetCategory = 'Web Application & Analytics Dashboard'
    store.setSelectedCategory(targetCategory)
    const filtered = store.filteredProjects
    expect(filtered.length).toBeGreaterThan(0)
    filtered.forEach(p => {
      expect(p.category).toBe(targetCategory)
    })
  })

  it('filters projects by search keyword', async () => {
    const store = useProjectStore()
    await store.fetchProjects()

    store.setSearchQuery('Dashboard OBE')
    const results = store.filteredProjects
    expect(results.length).toBeGreaterThan(0)
    expect(results[0].title).toContain('Dashboard OBE')
  })

  it('filters projects by leadMemberId and resets filters', async () => {
    const store = useProjectStore()
    await store.fetchProjects()

    store.setSelectedMemberId(6)
    expect(store.filteredProjects.length).toBeGreaterThan(0)
    store.filteredProjects.forEach(p => {
      expect(p.leadMemberId).toBe(6)
    })

    store.resetFilters()
    expect(store.selectedMemberId).toBeNull()
    expect(store.selectedCategory).toBe('All')
    expect(store.searchQuery).toBe('')
    expect(store.filteredProjects.length).toBe(18)
  })

  it('computes isEmpty correctly when no matches found', async () => {
    const store = useProjectStore()
    await store.fetchProjects()

    store.setSearchQuery('NonExistentKeywordXYZ123')
    expect(store.filteredProjects.length).toBe(0)
    expect(store.isEmpty).toBe(true)
  })

  it('handles simulated API error gracefully', async () => {
    const store = useProjectStore()
    apiService.setSimulateError(true)
    await store.fetchProjects()

    expect(store.projects).toEqual([])
    expect(store.loading).toBe(false)
    expect(store.error).toBeTruthy()
    expect(store.isEmpty).toBe(false)
  })
})
