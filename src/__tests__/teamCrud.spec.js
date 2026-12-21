import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import LoginView from '@/views/LoginView.vue'
import TeamCrudView from '@/views/TeamCrudView.vue'
import { adminAuth } from '@/utils/adminAuth'
import { apiService } from '@/services/api'

const TEST_USER = import.meta.env?.VITE_ADMIN_USERNAME || 'kelompok2'
const TEST_PASS = import.meta.env?.VITE_ADMIN_PASSWORD || 'kelompok2crud'

function makeRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>Home</div>' } },
      { path: '/projects/:id', component: { template: '<div>Detail</div>' } },
      { path: '/team/:id', component: { template: '<div>Member</div>' } },
      { path: '/login', name: 'Login', component: LoginView, meta: { standalone: true } },
      { path: '/teamcrud', name: 'TeamCrud', component: TeamCrudView, meta: { requiresAdmin: true, standalone: true } }
    ]
  })

  router.beforeEach((to) => {
    if (to.meta?.requiresAdmin && !adminAuth.isAuthenticated()) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
  })

  return router
}

describe('Login & TeamCrudView CRUD Flows', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    adminAuth.logout()
    apiService.setSimulateError(false)
    vi.spyOn(apiService, 'getProjects').mockResolvedValue({
      status: 200,
      data: [
        {
          id: '19',
          title: 'Proyek Uji CRUD',
          category: 'Web Application',
          status: 'Staging / UAT',
          summary: 'Ringkasan proyek uji untuk CRUD.',
          description: 'Latar belakang proyek uji untuk CRUD.',
          features: ['CRUD API'],
          techStack: ['Vue 3'],
          gallery: [],
          leadMemberId: 1,
          leadMemberName: 'Satria Faza Lutfian',
          contributors: [{ name: 'Satria Faza Lutfian', role: 'Full-Stack Developer' }]
        }
      ]
    })
    vi.spyOn(apiService, 'getTeamMembers').mockResolvedValue({
      status: 200,
      data: [
        { id: 1, name: 'Satria Faza Lutfian', role: 'Full-Stack Developer', skills: ['Vue 3'] }
      ]
    })
    vi.spyOn(apiService, 'getMessages').mockResolvedValue({
      status: 200,
      data: []
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    adminAuth.logout()
  })

  it('redirects unauthenticated access from /teamcrud to /login', async () => {
    const router = makeRouter()
    await router.push('/teamcrud')
    await router.isReady()

    expect(router.currentRoute.value.path).toBe('/login')
    expect(router.currentRoute.value.query.redirect).toBe('/teamcrud')
  })

  it('logs in via LoginView and redirects to /teamcrud', async () => {
    const router = makeRouter()
    await router.push('/login?redirect=/teamcrud')
    await router.isReady()

    const wrapper = mount(LoginView, {
      global: { plugins: [router] }
    })

    await wrapper.find('#login-username').setValue(TEST_USER)
    await wrapper.find('#login-password').setValue(TEST_PASS)
    await wrapper.find('form').trigger('submit.prevent')

    await new Promise(resolve => setTimeout(resolve, 260))
    await flushPromises()

    expect(adminAuth.isAuthenticated()).toBe(true)
    expect(router.currentRoute.value.path).toBe('/teamcrud')
  })

  it('creates and deletes a project via TeamCrudView', async () => {
    adminAuth.login(TEST_USER, TEST_PASS)

    const createSpy = vi.spyOn(apiService, 'createProject').mockResolvedValue({
      status: 201,
      data: {
        id: 20,
        title: 'Proyek Baru Modul 6',
        category: 'Web Application',
        status: 'Production',
        summary: 'Ringkasan proyek baru untuk modul 6.',
        description: 'Deskripsi lengkap proyek baru modul 6.',
        features: ['POST ke MockAPI'],
        techStack: ['Vue 3', 'MockAPI'],
        gallery: [],
        leadMemberId: 1,
        leadMemberName: 'Satria Faza Lutfian',
        contributors: [{ name: 'Satria Faza Lutfian', role: 'Full-Stack Developer' }]
      }
    })
    const deleteSpy = vi.spyOn(apiService, 'deleteProject').mockResolvedValue({
      status: 200,
      success: true,
      id: 20
    })

    const router = makeRouter()
    await router.push('/teamcrud')
    await router.isReady()

    const wrapper = mount(TeamCrudView, {
      global: {
        plugins: [router],
        stubs: { Teleport: true }
      }
    })
    await flushPromises()

    expect(wrapper.text()).toContain('Proyek Uji CRUD')

    // Buka modal tambah proyek
    const addBtn = wrapper.findAll('button').find(b => b.text().includes('+ Tambah Proyek'))
    await addBtn.trigger('click')

    await wrapper.find('#crud-proj-title').setValue('Proyek Baru Modul 6')
    await wrapper.find('#crud-proj-summary').setValue('Ringkasan proyek baru untuk modul 6.')
    await wrapper.find('#crud-proj-desc').setValue('Deskripsi lengkap proyek baru modul 6.')

    const saveBtn = wrapper.findAll('button').find(b => b.text().includes('Simpan Proyek'))
    await saveBtn.trigger('click')
    await flushPromises()

    expect(createSpy).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Proyek Baru Modul 6')

    // Hapus proyek baru lewat dialog konfirmasi
    const deleteButtons = wrapper.findAll('button').filter(b => b.text().trim() === 'Hapus')
    await deleteButtons[1].trigger('click')
    expect(wrapper.text()).toContain('Konfirmasi Penghapusan')

    const confirmBtn = wrapper.findAll('button').find(b => b.text().includes('Ya, Hapus Data'))
    await confirmBtn.trigger('click')
    await flushPromises()

    expect(deleteSpy).toHaveBeenCalledWith(20)
    expect(wrapper.text()).toContain('Proyek "Proyek Baru Modul 6" berhasil dihapus.')
    expect(wrapper.find('section').text()).not.toContain('Proyek Baru Modul 6')
  })

  it('hides public AppNavbar and AppFooter on standalone /login and /teamcrud routes', async () => {
    const router = makeRouter()
    await router.push('/login')
    await router.isReady()

    const wrapper = mount(App, {
      global: {
        plugins: [router],
        stubs: {
          AppNavbar: { template: '<div data-test="public-navbar" />' },
          AppBreadcrumb: { template: '<div data-test="public-breadcrumb" />' },
          AppFooter: { template: '<div data-test="public-footer" />' },
          Teleport: true
        }
      }
    })
    await flushPromises()

    expect(wrapper.find('[data-test="public-navbar"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="public-breadcrumb"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="public-footer"]').exists()).toBe(false)

    await router.push('/')
    await flushPromises()

    expect(wrapper.find('[data-test="public-navbar"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="public-footer"]').exists()).toBe(true)
  })

  it('supports search and project-by pill filter on TeamCrudView', async () => {
    adminAuth.login(TEST_USER, TEST_PASS)

    vi.spyOn(apiService, 'getProjects').mockResolvedValue({
      status: 200,
      data: [
        {
          id: '1',
          title: 'Zebra Monitoring',
          category: 'AI & Data',
          status: 'Completed',
          summary: 'Ringkasan zebra.',
          description: 'Deskripsi zebra.',
          leadMemberId: 1,
          leadMemberName: 'Satria Faza Lutfian'
        },
        {
          id: '2',
          title: 'Alpha Dashboard',
          category: 'Web Application',
          status: 'In Progress',
          summary: 'Ringkasan alpha.',
          description: 'Deskripsi alpha.',
          leadMemberId: 2,
          leadMemberName: 'Dimas Berlian Moeslim'
        }
      ]
    })
    vi.spyOn(apiService, 'getTeamMembers').mockResolvedValue({
      status: 200,
      data: [
        { id: 1, name: 'Satria Faza Lutfian', role: 'Full-Stack Developer', skills: ['Vue 3'] },
        { id: 2, name: 'Dimas Berlian Moeslim', role: 'Frontend Developer', skills: ['React'] }
      ]
    })

    const router = makeRouter()
    await router.push('/teamcrud')
    await router.isReady()

    const wrapper = mount(TeamCrudView, {
      global: {
        plugins: [router],
        stubs: { Teleport: true }
      }
    })
    await flushPromises()

    // Filter Project by Anggota via pill
    const satriaPill = wrapper.findAll('[aria-label="Filter Project by Anggota"] button').find(b => b.text().includes('Satria Faza Lutfian'))
    await satriaPill.trigger('click')
    expect(wrapper.findAll('section h2').map(h => h.text())).toEqual(['Zebra Monitoring'])

    // Reset via Semua pill lalu filter SearchBar
    const allPill = wrapper.findAll('[aria-label="Filter Project by Anggota"] button').find(b => b.text().includes('Semua'))
    await allPill.trigger('click')
    await wrapper.find('input[type="text"]').setValue('Alpha')
    expect(wrapper.findAll('section h2').map(h => h.text())).toEqual(['Alpha Dashboard'])
  })

  it('deletes newly created member with MockAPI "team" Object ID without removing legacy member #1', async () => {
    adminAuth.login(TEST_USER, TEST_PASS)

    vi.spyOn(apiService, 'createTeamMember').mockResolvedValue({
      status: 201,
      data: {
        id: 1,
        _apiId: '1',
        _recordKey: 'team:1',
        team: '1',
        name: 'AAAA',
        role: 'Web Developer',
        skills: []
      }
    })
    const deleteMemberSpy = vi.spyOn(apiService, 'deleteTeamMember').mockResolvedValue({
      status: 200,
      success: true,
      id: 1
    })

    const router = makeRouter()
    await router.push('/teamcrud')
    await router.isReady()

    const wrapper = mount(TeamCrudView, {
      global: {
        plugins: [router],
        stubs: { Teleport: true }
      }
    })
    await flushPromises()

    const teamTab = wrapper.findAll('button[role="tab"]').find(b => b.text().includes('Anggota Tim'))
    await teamTab.trigger('click')

    const addMemBtn = wrapper.findAll('button').find(b => b.text().includes('+ Tambah Anggota'))
    await addMemBtn.trigger('click')
    await wrapper.find('#crud-mem-name').setValue('AAAA')
    const saveMemBtn = wrapper.findAll('button').find(b => b.text().includes('Simpan Anggota'))
    await saveMemBtn.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('AAAA')

    const deleteButtons = wrapper.findAll('button').filter(b => b.text().trim() === 'Hapus')
    await deleteButtons[1].trigger('click')
    const confirmBtn = wrapper.findAll('button').find(b => b.text().includes('Ya, Hapus Data'))
    await confirmBtn.trigger('click')
    await flushPromises()

    expect(deleteMemberSpy).toHaveBeenCalledWith('1')
    expect(wrapper.find('section').text()).not.toContain('AAAA')
    expect(wrapper.find('section').text()).toContain('Satria Faza Lutfian')
  })

  it('auto-dismisses floating popup feedback after timer expires', async () => {
    vi.useFakeTimers()
    try {
      adminAuth.login(TEST_USER, TEST_PASS)
      vi.spyOn(apiService, 'createTeamMember').mockResolvedValue({
        status: 201,
        data: { id: 7, name: 'Anggota Toast', role: 'Developer', skills: [] }
      })

      const router = makeRouter()
      await router.push('/teamcrud')
      await router.isReady()

      const wrapper = mount(TeamCrudView, {
        global: {
          plugins: [router],
          stubs: { Teleport: true, Transition: false }
        }
      })
      await flushPromises()

      const teamTab = wrapper.findAll('button[role="tab"]').find(b => b.text().includes('Anggota Tim'))
      await teamTab.trigger('click')
      await wrapper.findAll('button').find(b => b.text().includes('+ Tambah Anggota')).trigger('click')
      await wrapper.find('#crud-mem-name').setValue('Anggota Toast')
      await wrapper.findAll('button').find(b => b.text().includes('Simpan Anggota')).trigger('click')
      await flushPromises()

      const toast = wrapper.find('[role="status"]')
      expect(toast.exists()).toBe(true)
      expect(toast.text()).toContain('Anggota Ditambahkan')
      expect(toast.text()).toContain('4s')

      await vi.advanceTimersByTimeAsync(4100)
      await flushPromises()

      expect(wrapper.find('[role="status"]').exists()).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })

  it('paginates projects by 6 items per page and keeps tab bar sticky', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    adminAuth.login(TEST_USER, TEST_PASS)

    const manyProjects = Array.from({ length: 8 }, (_, idx) => ({
      id: String(idx + 1),
      title: `Proyek Halaman ${idx + 1}`,
      category: 'Web Application',
      status: 'Completed',
      summary: `Ringkasan proyek ${idx + 1}`,
      description: `Deskripsi proyek ${idx + 1}`,
      leadMemberId: 1,
      leadMemberName: 'Satria Faza Lutfian'
    }))

    vi.spyOn(apiService, 'getProjects').mockResolvedValue({
      status: 200,
      data: manyProjects
    })

    const router = makeRouter()
    await router.push('/teamcrud')
    await router.isReady()

    const wrapper = mount(TeamCrudView, {
      global: {
        plugins: [router],
        stubs: { Teleport: true }
      }
    })
    await flushPromises()

    // Sticky class present on tab container
    expect(wrapper.find('.sticky').exists()).toBe(true)

    // Halaman 1 hanya menampilkan 6 item
    expect(wrapper.findAll('section h2')).toHaveLength(6)
    expect(wrapper.find('nav[aria-label="Navigasi halaman data"]').text()).toContain('Halaman 1 dari 2')

    // Pindah ke halaman 2
    const page2Btn = wrapper.findAll('nav[aria-label="Navigasi halaman data"] button').find(b => b.text().trim() === '2')
    await page2Btn.trigger('click')
    expect(wrapper.findAll('section h2')).toHaveLength(2)
    expect(wrapper.find('section h2').text()).toBe('Proyek Halaman 7')
    expect(wrapper.find('nav[aria-label="Navigasi halaman data"]').text()).toContain('Halaman 2 dari 2')
  })
})
