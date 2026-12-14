import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import ProjectDetailView from '@/views/ProjectDetailView.vue'
import { apiService } from '@/services/api'

const sampleProjects = [
  {
    id: 1,
    title: 'Dashboard OBE - Outcome-Based Education',
    category: 'Web Application',
    summary: 'Tujuan proyek untuk memantau CLO dan PLO.',
    description: 'Latar belakang proyek dikembangkan untuk evaluasi akademik berbasis data.',
    features: ['Autentikasi berbasis role', 'Upload CSV nilai CLO'],
    techStack: ['React 19', 'Laravel 12', 'PostgreSQL 16'],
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
    status: 'Staging / UAT'
  },
  {
    id: 2,
    title: 'WattCare - Electricity Usage Monitoring',
    category: 'Web Application',
    summary: 'Tujuan memantau konsumsi listrik rumah tangga.',
    description: 'Latar belakang WattCare menganalisis penggunaan watt elektronik.',
    features: ['Input daya perangkat'],
    techStack: ['PHP', 'MySQL'],
    thumbnail: '',
    gallery: [''],
    leadMemberId: 1,
    leadMemberName: 'Satria Faza Lutfian',
    contributors: [{ name: 'Satria Faza Lutfian', role: 'Web Developer' }],
    liveUrl: '',
    githubUrl: '',
    status: 'Academic Project'
  }
]

const sampleMembers = [
  { id: 1, name: 'Satria Faza Lutfian', role: 'Full-Stack Developer' }
]

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/projects', component: { template: '<div />' } },
      { path: '/team', component: { template: '<div />' } },
      { path: '/team/:id', component: { template: '<div />' } },
      { path: '/projects/:id', name: 'ProjectDetail', component: ProjectDetailView }
    ]
  })
}

describe('ProjectDetailView Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    apiService.setSimulateError(false)
    vi.spyOn(apiService, 'getTeamMembers').mockResolvedValue({ status: 200, data: sampleMembers })
    vi.spyOn(apiService, 'getProjectById').mockImplementation(async (id) => {
      const found = sampleProjects.find(p => Number(p.id) === Number(id))
      if (!found) {
        const err = new Error(`Proyek dengan ID ${id} tidak ditemukan di server API.`)
        err.status = 404
        throw err
      }
      return { status: 200, data: found }
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders tujuan, latar belakang, fitur, tech stack, visual gallery, and contributors from API', async () => {
    const router = makeRouter()
    await router.push('/projects/1?from=projects')
    await router.isReady()

    const wrapper = mount(ProjectDetailView, {
      global: { plugins: [router] }
    })
    await flushPromises()

    const text = wrapper.text()
    expect(text).toContain('Dashboard OBE - Outcome-Based Education')
    expect(text).toContain('Tujuan Proyek')
    expect(text).toContain('Tujuan proyek untuk memantau CLO dan PLO.')
    expect(text).toContain('Latar Belakang')
    expect(text).toContain('Latar belakang proyek dikembangkan untuk evaluasi akademik berbasis data.')
    expect(text).toContain('Fitur Utama')
    expect(text).toContain('Autentikasi berbasis role')
    expect(text).toContain('Tech Stack')
    expect(text).toContain('React 19')
    expect(text).toContain('Kontributor')
    expect(text).toContain('Satria Faza Lutfian')
    expect(text).toContain('Full-Stack Developer')

    const mainImg = wrapper.find('img')
    expect(mainImg.exists()).toBe(true)
    expect(mainImg.attributes('src')).toContain('unsplash.com')
    expect(wrapper.find('a[href="/team/1"]').exists()).toBe(true)
  })

  it('renders clean visual fallback when project has empty thumbnail and gallery [""]', async () => {
    const router = makeRouter()
    await router.push('/projects/2?from=team&member=1')
    await router.isReady()

    const wrapper = mount(ProjectDetailView, {
      global: { plugins: [router] }
    })
    await flushPromises()

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toContain('Pratinjau visual proyek belum tersedia')
    expect(wrapper.text()).toContain('Kembali ke Profil Satria Faza Lutfian')
  })

  it('renders StateError when project ID is not found (404)', async () => {
    const router = makeRouter()
    await router.push('/projects/999')
    await router.isReady()

    const wrapper = mount(ProjectDetailView, {
      global: { plugins: [router] }
    })
    await flushPromises()

    expect(wrapper.text()).toContain('Proyek Tidak Ditemukan')
    expect(wrapper.text()).toContain('999')
  })
})
