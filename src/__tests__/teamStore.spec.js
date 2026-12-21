import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTeamStore } from '@/stores/team'
import { apiService } from '@/services/api'

const mockTeamMembers = [
  {
    id: 1,
    name: 'Satria Faza Lutfian',
    role: 'Mahasiswa Telkom University | Full-Stack Developer',
    bio: 'Fokus pengembangan aplikasi web frontend hingga backend.',
    avatar: '',
    skills: ['Vue.js', 'Laravel', 'PostgreSQL'],
    github: 'https://github.com/satriafazal',
    linkedin: 'https://www.linkedin.com/in/satriafazal/',
    email: 'satriafaza24@gmail.com',
    contribution: 'Membuat Website'
  },
  {
    id: 2,
    name: 'Dimas Berlian Moeslim',
    role: 'Mahasiswa Telkom University',
    bio: '',
    avatar: '',
    skills: ['Laravel', 'MySQL'],
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    email: '',
    contribution: ''
  }
]

describe('useTeamStore Pinia Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    apiService.setSimulateError(false)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => mockTeamMembers
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('fetches team members and resolves getMemberById', async () => {
    const store = useTeamStore()
    await store.fetchMembers()

    expect(store.members).toHaveLength(2)
    expect(store.totalMembers).toBe(2)
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
    expect(store.getMemberById(1)?.name).toBe('Satria Faza Lutfian')
    expect(store.getMemberById('2')?.name).toBe('Dimas Berlian Moeslim')
  })

  it('uses cached members unless force is true', async () => {
    const store = useTeamStore()
    await store.fetchMembers()
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)

    await store.fetchMembers()
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)

    await store.fetchMembers({ force: true })
    expect(globalThis.fetch).toHaveBeenCalledTimes(2)
  })

  it('fetches member by id and handles missing member (404)', async () => {
    const store = useTeamStore()
    await store.fetchMemberById(2)
    expect(store.currentMember?.name).toBe('Dimas Berlian Moeslim')
    expect(store.detailError).toBeNull()

    await store.fetchMemberById(99)
    expect(store.currentMember).toBeNull()
    expect(store.detailError).toContain('tidak ditemukan')
  })

  it('handles simulated API error when fetching team members', async () => {
    const store = useTeamStore()
    apiService.setSimulateError(true)

    await store.fetchMembers()
    expect(store.members).toEqual([])
    expect(store.loading).toBe(false)
    expect(store.error).toBeTruthy()
  })
})
