import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectStore } from '@/stores/projects'
import { apiService } from '@/services/api'

const mockApiProjects = [
  {
    id: 1,
    title: 'Dashboard OBE - Outcome-Based Education',
    slug: 'dashboard-obe',
    category: 'Web Application',
    summary: 'Dashboard analitik untuk memantau ketercapaian CLO dan PLO.',
    description: 'Dashboard OBE dikembangkan menggunakan React, TypeScript, Laravel, dan PostgreSQL.',
    features: ['Autentikasi berbasis role', 'Upload nilai CLO via CSV'],
    techStack: ['React 19', 'TypeScript', 'Laravel 12', 'PostgreSQL 16'],
    thumbnail: '',
    gallery: [
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80'
    ],
    leadMemberId: 1,
    leadMemberName: 'Satria Faza Lutfian',
    contributors: [{ name: 'Satria Faza Lutfian', role: 'Full-Stack Developer' }],
    liveUrl: 'https://github.com/satriafazal?tab=repositories',
    githubUrl: 'https://github.com/satriafazal?tab=repositories',
    status: 'Staging / UAT',
    featured: true
  },
  {
    id: 2,
    title: 'WattCare - Electricity Usage Monitoring',
    slug: 'wattcare',
    category: 'Web Application',
    summary: 'Aplikasi web untuk memantau konsumsi listrik rumah tangga dan emisi CO2.',
    description: 'WattCare menghitung konsumsi watt perangkat, biaya, dan rekomendasi hemat energi.',
    features: ['Input daya perangkat', 'Grafik konsumsi 7 hari'],
    techStack: ['PHP', 'JavaScript', 'Bootstrap', 'MySQL'],
    thumbnail: '',
    gallery: [''],
    leadMemberId: 1,
    leadMemberName: 'Satria Faza Lutfian',
    contributors: [{ name: 'Satria Faza Lutfian', role: 'Web Developer' }],
    liveUrl: '',
    githubUrl: '',
    status: 'Academic Project',
    featured: true
  },
  {
    id: 3,
    title: 'E-Furniture - Furniture Web Application',
    slug: 'e-furniture',
    category: 'Web Application',
    summary: 'Aplikasi web bertema furnitur menggunakan Laravel, Blade, dan MySQL.',
    description: 'Pengembangan struktur MVC Laravel, routing, controller, dan integrasi MySQL.',
    features: ['Pola MVC Laravel', 'Tampilan Blade'],
    techStack: ['Laravel 12.14.1', 'PHP', 'Blade', 'MySQL'],
    thumbnail: '',
    gallery: [''],
    leadMemberId: 1,
    leadMemberName: 'Satria Faza Lutfian',
    contributors: [{ name: 'Satria Faza Lutfian', role: 'Web Developer' }],
    liveUrl: 'https://github.com/satriafazal?tab=repositories',
    githubUrl: 'https://github.com/satriafazal?tab=repositories',
    status: 'Academic Project',
    featured: true
  },
  {
    id: 4,
    title: 'Website Manajemen Tenant Beltway Office Park',
    slug: 'beltway-office-park',
    category: 'Web Application',
    summary: 'Website manajemen tenant dan gedung kawasan Beltway Office Park.',
    description: 'Sistem manajemen tenant, ketersediaan ruang, galeri, dan CMS artikel.',
    features: ['Dashboard analitik', 'Tenant & Building management'],
    techStack: ['Laravel', 'PHP', 'MySQL', 'Figma'],
    thumbnail: '',
    gallery: [''],
    leadMemberId: 2,
    leadMemberName: 'Dimas Berlian Moeslim',
    contributors: [{ name: 'Dimas Berlian Moeslim', role: 'Web Developer' }],
    liveUrl: '',
    githubUrl: '',
    status: 'Development',
    featured: false
  },
  {
    id: 7,
    title: 'Website Helpdesk Ticketing',
    slug: 'helpdesk-ticketing',
    category: 'Web Application',
    summary: 'Platform tiket layanan bantuan terstruktur.',
    description: 'Sistem helpdesk ticketing untuk pengelolaan laporan pengguna.',
    features: ['Manajemen tiket', 'Pelacakan status'],
    techStack: ['Laravel', 'PHP', 'MySQL'],
    thumbnail: '',
    gallery: [],
    leadMemberId: 3,
    leadMemberName: 'Fakhri Muhammad',
    contributors: [{ name: 'Fakhri Muhammad', role: 'Web Developer' }],
    liveUrl: '',
    githubUrl: '',
    status: 'Academic Project',
    featured: false
  },
  {
    id: 10,
    title: 'Website Layanan Kesehatan Medicall',
    slug: 'medicall-khansa',
    category: 'Web Application',
    summary: 'Portal layanan kesehatan dan konsultasi medis.',
    description: 'Platform informasi kesehatan dengan jadwal layanan dokter.',
    features: ['Jadwal dokter', 'Pendaftaran konsultasi'],
    techStack: ['Laravel', 'PHP', 'MySQL'],
    thumbnail: '',
    gallery: [],
    leadMemberId: 4,
    leadMemberName: 'Khansa Khairun Nisa',
    contributors: [{ name: 'Khansa Khairun Nisa', role: 'Web Developer' }],
    liveUrl: '',
    githubUrl: '',
    status: 'Academic Project',
    featured: false
  },
  {
    id: 13,
    title: 'PAKAR-AIR - Pendeteksi Kualitas Air Berbasis AI dan Rekognisi Citra',
    slug: 'pakar-air',
    category: 'Web Application',
    summary: 'Platform web yang memanfaatkan AI dan rekognisi citra untuk mendeteksi kualitas air.',
    description: 'Sistem deteksi kualitas air berbasis citra menggunakan integrasi AI.',
    features: ['Unggah citra sampel air', 'Analisis kualitas berbasis AI'],
    techStack: ['Vue 3', 'Python', 'REST API'],
    thumbnail: '',
    gallery: [],
    leadMemberId: 5,
    leadMemberName: 'Alizha Tiara Syafahira',
    contributors: [{ name: 'Alizha Tiara Syafahira', role: 'Web Developer' }],
    liveUrl: '',
    githubUrl: '',
    status: 'Academic Project',
    featured: false
  },
  {
    id: 17,
    title: 'Website Mini CRM & POS Sistrack',
    slug: 'sistrack-crm-pos',
    category: 'Web Application',
    summary: 'Sistem mini CRM dan Point of Sale untuk operasional bisnis.',
    description: 'Pengelolaan transaksi POS dan relasi pelanggan terintegrasi.',
    features: ['Point of Sale', 'Manajemen pelanggan CRM'],
    techStack: ['Laravel', 'PHP', 'MySQL'],
    thumbnail: '',
    gallery: [],
    leadMemberId: 6,
    leadMemberName: 'Muhammad Anshari Hakam',
    contributors: [{ name: 'Muhammad Anshari Hakam', role: 'Web Developer' }],
    liveUrl: '',
    githubUrl: '',
    status: 'Academic Project',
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

  it('initializes with default state values', () => {
    const store = useProjectStore()
    expect(store.projects).toEqual([])
    expect(store.currentProject).toBeNull()
    expect(store.loading).toBe(false)
    expect(store.detailLoading).toBe(false)
    expect(store.error).toBeNull()
    expect(store.detailError).toBeNull()
    expect(store.searchQuery).toBe('')
    expect(store.selectedCategory).toBe('All')
    expect(store.selectedMemberId).toBeNull()
    expect(store.categories).toEqual(['All'])
  })

  it('fetches projects from API and builds dynamic unique categories', async () => {
    const customProjects = [
      ...mockApiProjects,
      { ...mockApiProjects[0], id: 90, category: ' web application ' },
      { ...mockApiProjects[1], id: 91, category: 'UI/UX Design' }
    ]
    globalThis.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => customProjects
    })

    const store = useProjectStore()
    await store.fetchProjects()

    expect(store.projects).toHaveLength(10)
    expect(store.totalProjectsCount).toBe(10)
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
    expect(store.categories).toEqual(['All', 'Web Application', 'UI/UX Design'])
  })

  it('resets selectedCategory to All if previous category disappears after fetch', async () => {
    const store = useProjectStore()
    store.setSelectedCategory('Mobile App')
    await store.fetchProjects()

    expect(store.categories).toEqual(['All', 'Web Application'])
    expect(store.selectedCategory).toBe('All')
  })

  it('filters projects by category, search keyword, and leadMemberId then resets', async () => {
    const store = useProjectStore()
    await store.fetchProjects()

    store.setSelectedCategory('Web Application')
    expect(store.filteredProjects).toHaveLength(8)

    store.setSearchQuery('PAKAR-AIR')
    expect(store.filteredProjects).toHaveLength(1)
    expect(store.filteredProjects[0].leadMemberName).toBe('Alizha Tiara Syafahira')

    store.setSearchQuery('')
    store.setSelectedMemberId(1)
    expect(store.filteredProjects).toHaveLength(3)
    store.filteredProjects.forEach(p => {
      expect(p.leadMemberId).toBe(1)
    })

    store.resetFilters()
    expect(store.selectedMemberId).toBeNull()
    expect(store.selectedCategory).toBe('All')
    expect(store.searchQuery).toBe('')
    expect(store.filteredProjects).toHaveLength(8)
  })

  it('computes isEmpty correctly when no matches found', async () => {
    const store = useProjectStore()
    await store.fetchProjects()

    store.setSearchQuery('KataKunciTidakAdaXYZ')
    expect(store.filteredProjects).toHaveLength(0)
    expect(store.isEmpty).toBe(true)
  })

  it('fetches single project detail via fallback list and handles 404 not found', async () => {
    globalThis.fetch.mockImplementation(async (url) => {
      if (String(url).endsWith('/projects/2')) {
        return { ok: false, status: 404, statusText: 'Not Found' }
      }
      if (String(url).endsWith('/projects/999')) {
        return { ok: false, status: 404, statusText: 'Not Found' }
      }
      return {
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => mockApiProjects
      }
    })

    const store = useProjectStore()
    await store.fetchProjectById(2)
    expect(store.detailError).toBeNull()
    expect(store.currentProject?.title).toBe('WattCare - Electricity Usage Monitoring')

    await store.fetchProjectById(999)
    expect(store.currentProject).toBeNull()
    expect(store.detailError).toContain('tidak ditemukan')
  })

  it('handles simulated API error gracefully on list and detail', async () => {
    const store = useProjectStore()
    apiService.setSimulateError(true)

    await store.fetchProjects()
    expect(store.projects).toEqual([])
    expect(store.loading).toBe(false)
    expect(store.error).toBeTruthy()
    expect(store.isEmpty).toBe(false)

    await store.fetchProjectById(1)
    expect(store.currentProject).toBeNull()
    expect(store.detailLoading).toBe(false)
    expect(store.detailError).toBeTruthy()
  })
})
