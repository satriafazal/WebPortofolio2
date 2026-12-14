import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'
import { useProjectStore } from '@/stores/projects'
import { useTeamStore } from '@/stores/team'

const DummyView = { template: '<div>Dummy</div>' }

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'Home', component: DummyView },
      { path: '/projects', name: 'Projects', component: DummyView },
      { path: '/projects/:id', name: 'ProjectDetail', component: DummyView },
      { path: '/team', name: 'Team', component: DummyView },
      { path: '/team/:id', name: 'MemberDetail', component: DummyView },
      { path: '/contact', name: 'Contact', component: DummyView }
    ]
  })
}

describe('AppBreadcrumb Navigation Flows', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const projectStore = useProjectStore()
    const teamStore = useTeamStore()

    projectStore.currentProject = {
      id: 1,
      title: 'Dashboard OBE - Outcome-Based Education',
      leadMemberId: 1
    }
    teamStore.members = [
      { id: 1, name: 'Satria Faza Lutfian' },
      { id: 2, name: 'Dimas Berlian Moeslim' }
    ]
  })

  it('is hidden on Home route (/)', async () => {
    const router = makeRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(AppBreadcrumb, {
      global: { plugins: [router] }
    })
    expect(wrapper.find('nav[aria-label="Breadcrumb"]').exists()).toBe(false)
  })

  it('renders Overview -> Showcase Proyek -> Detail flow', async () => {
    const router = makeRouter()
    await router.push('/projects/1?from=projects')
    await router.isReady()

    const wrapper = mount(AppBreadcrumb, {
      global: { plugins: [router] }
    })
    await flushPromises()

    const nav = wrapper.find('nav[aria-label="Breadcrumb"]')
    expect(nav.exists()).toBe(true)
    expect(nav.text()).toContain('Overview')
    expect(nav.text()).toContain('Showcase Proyek')
    expect(nav.text()).toContain('Dashboard OBE - Outcome-Based Education')

    const hrefs = nav.findAll('a').map(a => a.attributes('href'))
    expect(hrefs).toEqual(['/', '/projects'])
  })

  it('renders Overview -> Tim Kami -> Anggota -> Detail flow', async () => {
    const router = makeRouter()
    await router.push('/projects/1?from=team&member=1')
    await router.isReady()

    const wrapper = mount(AppBreadcrumb, {
      global: { plugins: [router] }
    })
    await flushPromises()

    const nav = wrapper.find('nav[aria-label="Breadcrumb"]')
    expect(nav.text()).toContain('Overview')
    expect(nav.text()).toContain('Tim Kami')
    expect(nav.text()).toContain('Satria Faza Lutfian')
    expect(nav.text()).toContain('Dashboard OBE - Outcome-Based Education')

    const hrefs = nav.findAll('a').map(a => a.attributes('href'))
    expect(hrefs).toEqual(['/', '/team', '/team/1'])
  })

  it('renders direct Overview -> Detail flow when coming from Home', async () => {
    const router = makeRouter()
    await router.push('/projects/1?from=home')
    await router.isReady()

    const wrapper = mount(AppBreadcrumb, {
      global: { plugins: [router] }
    })
    await flushPromises()

    const nav = wrapper.find('nav[aria-label="Breadcrumb"]')
    expect(nav.text()).toContain('Overview')
    expect(nav.text()).not.toContain('Showcase Proyek')
    expect(nav.text()).toContain('Dashboard OBE - Outcome-Based Education')

    const hrefs = nav.findAll('a').map(a => a.attributes('href'))
    expect(hrefs).toEqual(['/'])
  })
})
