import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { apiService } from '@/services/api'

describe('apiService.submitContact', () => {
  beforeEach(() => {
    apiService.setSimulateError(false)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sends POST request to /messages endpoint and returns saved record on 201', async () => {
    const savedPayload = {
      id: '1',
      name: 'Budi Santoso',
      email: 'budi@contoh.com',
      subject: 'Diskusi Proyek',
      message: 'Halo Kelompok 2, ingin berdiskusi.',
      submittedAt: '2026-12-15T15:00:00.000Z'
    }

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 201,
      statusText: 'Created',
      json: async () => savedPayload
    })

    const res = await apiService.submitContact({
      name: 'Budi Santoso',
      email: 'budi@contoh.com',
      subject: 'Diskusi Proyek',
      message: 'Halo Kelompok 2, ingin berdiskusi.'
    })

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(fetchSpy.mock.calls[0][0]).toMatch(/\/messages$/)
    expect(fetchSpy.mock.calls[0][1].method).toBe('POST')
    expect(res.success).toBe(true)
    expect(res.status).toBe(201)
    expect(res.receivedData).toEqual(savedPayload)
  })

  it('throws 400 validation error when required fields are missing', async () => {
    await expect(apiService.submitContact({ name: '', email: '', message: '' }))
      .rejects.toMatchObject({ status: 400 })
  })

  it('throws 404 error when /messages resource is not active yet in MockAPI', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found'
    })

    await expect(
      apiService.submitContact({
        name: 'Budi',
        email: 'budi@contoh.com',
        message: 'Pesan uji coba lengkap.'
      })
    ).rejects.toMatchObject({ status: 404 })
  })

  it('throws 500 error when simulateNetworkError is enabled', async () => {
    apiService.setSimulateError(true)
    await expect(
      apiService.submitContact({
        name: 'Budi',
        email: 'budi@contoh.com',
        message: 'Pesan uji coba lengkap.'
      })
    ).rejects.toMatchObject({ status: 500 })
  })

  it('throws friendly Indonesian network error when fetch fails offline', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(apiService.getProjects()).rejects.toMatchObject({
      status: 0,
      message: expect.stringContaining('Tidak dapat terhubung ke layanan saat ini')
    })
  })

  it('performs POST, PUT, and DELETE for projects and team members', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ id: '19', title: 'Proyek Baru', leadMemberId: '1', techStack: ['Vue 3'], features: [], gallery: [], contributors: [] })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: '19', title: 'Proyek Diedit', leadMemberId: '1', techStack: ['Vue 3'], features: [], gallery: [], contributors: [] })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: '19' })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ id: '7', name: 'Anggota Baru', skills: ['Figma'] })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: '7', name: 'Anggota Diedit', skills: ['Figma'] })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: '7' })
      })

    const createdProj = await apiService.createProject({ title: 'Proyek Baru' })
    expect(createdProj.data.id).toBe(19)
    expect(fetchSpy.mock.calls[0][1].method).toBe('POST')

    const updatedProj = await apiService.updateProject(19, { title: 'Proyek Diedit' })
    expect(updatedProj.data.title).toBe('Proyek Diedit')
    expect(fetchSpy.mock.calls[1][1].method).toBe('PUT')

    const deletedProj = await apiService.deleteProject(19)
    expect(deletedProj.success).toBe(true)
    expect(fetchSpy.mock.calls[2][1].method).toBe('DELETE')

    const createdMem = await apiService.createTeamMember({ name: 'Anggota Baru' })
    expect(createdMem.data.id).toBe(7)
    expect(fetchSpy.mock.calls[3][1].method).toBe('POST')

    const updatedMem = await apiService.updateTeamMember(7, { name: 'Anggota Diedit' })
    expect(updatedMem.data.name).toBe('Anggota Diedit')
    expect(fetchSpy.mock.calls[4][1].method).toBe('PUT')

    const deletedMem = await apiService.deleteTeamMember(7)
    expect(deletedMem.success).toBe(true)
    expect(fetchSpy.mock.calls[5][1].method).toBe('DELETE')
  })

  it('resolves custom MockAPI Object ID field (e.g. "team") on team creation and deletion', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ team: '1', name: 'AAAA', role: 'Developer', skills: [] })
    })

    const created = await apiService.createTeamMember({ name: 'AAAA', role: 'Developer' })
    expect(created.data.id).toBe(1)
    expect(created.data._apiId).toBe('1')
    expect(created.data._recordKey).toBe('team:1')

    await expect(apiService.deleteTeamMember(undefined)).rejects.toThrow('Data anggota belum memiliki identitas yang valid.')

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ([
        { id: '9', name: 'Penguji', email: 'a@b.com', message: 'Isi pesan panjang', submittedAt: '2026-12-21T15:00:00Z' }
      ])
    })
    const msgs = await apiService.getMessages()
    expect(msgs.data[0].id).toBe(9)
    expect(msgs.data[0]._apiId).toBe('9')
  })
})
