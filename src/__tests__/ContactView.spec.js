import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import ContactView from '@/views/ContactView.vue'
import { apiService } from '@/services/api'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/contact', component: ContactView },
      { path: '/team', component: { template: '<div>Team</div>' } },
      { path: '/team/:id', component: { template: '<div>Member</div>' } }
    ]
  })
}

describe('ContactView Floating Toast Feedback', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.spyOn(apiService, 'getTeamMembers').mockResolvedValue({
      status: 200,
      data: [
        { id: 1, name: 'Satria Faza Lutfian', role: 'Web Developer', email: 'satria@contoh.com' }
      ]
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('shows floating auto-dismiss toast on successful submit and resets form', async () => {
    vi.useFakeTimers()
    vi.spyOn(apiService, 'submitContact').mockResolvedValue({
      status: 201,
      success: true,
      receivedData: {}
    })

    const router = makeRouter()
    await router.push('/contact')
    await router.isReady()

    const wrapper = mount(ContactView, {
      global: {
        plugins: [router],
        stubs: { Teleport: true, Transition: false }
      }
    })
    await flushPromises()

    await wrapper.find('#contact-name').setValue('Budi Santoso')
    await wrapper.find('#contact-email').setValue('budi@contoh.com')
    await wrapper.find('#contact-subject').setValue('Diskusi Proyek')
    await wrapper.find('#contact-message').setValue('Halo tim, saya ingin berdiskusi tentang proyek ini.')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    const toast = wrapper.find('[role="status"]')
    expect(toast.exists()).toBe(true)
    expect(toast.text()).toContain('Pesan Terkirim')
    expect(toast.text()).toContain('Budi Santoso')
    expect(toast.text()).toContain('Diskusi Proyek')
    expect(toast.text()).toContain('4s')
    expect(wrapper.find('#contact-name').element.value).toBe('')

    await vi.advanceTimersByTimeAsync(4100)
    await flushPromises()
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  })

  it('shows error toast when submitContact fails', async () => {
    vi.spyOn(apiService, 'submitContact').mockRejectedValue(new Error('Layanan sedang mengalami kendala. Silakan coba lagi.'))

    const router = makeRouter()
    await router.push('/contact')
    await router.isReady()

    const wrapper = mount(ContactView, {
      global: {
        plugins: [router],
        stubs: { Teleport: true, Transition: false }
      }
    })
    await flushPromises()

    await wrapper.find('#contact-name').setValue('Budi Santoso')
    await wrapper.find('#contact-email').setValue('budi@contoh.com')
    await wrapper.find('#contact-message').setValue('Halo tim, saya ingin berdiskusi tentang proyek ini.')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    const toast = wrapper.find('[role="status"]')
    expect(toast.exists()).toBe(true)
    expect(toast.text()).toContain('Gagal Mengirim Pesan')
    expect(toast.text()).toContain('Layanan sedang mengalami kendala. Silakan coba lagi.')
  })
})
