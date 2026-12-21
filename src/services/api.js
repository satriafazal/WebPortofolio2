/**
 * Live REST API Service Layer
 * Mengonsumsi live API MockAPI (atau server REST kompatibel).
 * Mendukung operasi GET, POST, PUT, dan DELETE sesuai pola Modul 6.
 */

// Otomatis bersihkan URL jika ada trailing '/:endpoint' atau '/'
const normalizeApiBaseUrl = (url) =>
  (url || '')
    .trim()
    .replace(/\/:endpoint\/?$/, '')
    .replace(/\/$/, '')

const BASE_URL =
  normalizeApiBaseUrl(import.meta.env?.VITE_MOCKAPI_URL) ||
  'https://6b05bbbbdb01cf463608ffe1.mockapi.io/api/v1'

const MESSAGES_BASE_URL =
  normalizeApiBaseUrl(import.meta.env?.VITE_MOCKAPI_MESSAGES_URL) || BASE_URL

const MESSAGES_ENDPOINT = MESSAGES_BASE_URL.endsWith('/messages')
  ? MESSAGES_BASE_URL
  : `${MESSAGES_BASE_URL}/messages`

const STORAGE_KEY = 'simulate_api_error'

const getStoredSimulateError = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(STORAGE_KEY) === 'true'
    }
  } catch {
    // ignore
  }
  return false
}

let simulateNetworkError = getStoredSimulateError()

const parseArrayField = (value) => {
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value || '[]')
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

const hasValue = (val) => val !== undefined && val !== null && String(val).trim() !== ''

const normalizeId = (id) => {
  if (!hasValue(id)) return id
  const num = Number(id)
  return Number.isNaN(num) ? id : num
}

const resolveRecordIds = (item, altKeys = []) => {
  if (!item || typeof item !== 'object') {
    return { id: undefined, _apiId: undefined, _recordKey: undefined }
  }
  const nativeId = hasValue(item.id) ? item.id : (hasValue(item._id) ? item._id : undefined)
  // Hanya pakai nama kolom Object ID khusus MockAPI (mis. "team" di /team) bila "id" tidak ada
  const customKey = nativeId === undefined ? altKeys.find(k => hasValue(item[k])) : undefined
  const endpointRawId = nativeId !== undefined ? nativeId : (customKey ? item[customKey] : undefined)
  const recordKey = customKey
    ? `${customKey}:${item[customKey]}`
    : (nativeId !== undefined ? `id:${nativeId}` : undefined)

  return {
    id: normalizeId(endpointRawId),
    _apiId: endpointRawId !== undefined ? String(endpointRawId) : undefined,
    _recordKey: recordKey
  }
}

const createApiError = (message, status, cause) => {
  const err = new Error(message)
  err.status = status
  if (cause !== undefined) err.cause = cause
  return err
}

const assertValidId = (id, label = 'data') => {
  if (!hasValue(id) || String(id) === 'undefined' || String(id) === 'null') {
    throw createApiError(`Data ${label} belum memiliki identitas yang valid.`, 400)
  }
}

const normalizeProject = (p) => ({
  ...p,
  ...resolveRecordIds(p, ['project', 'projects', 'projectId']),
  leadMemberId: normalizeId(p.leadMemberId),
  techStack: parseArrayField(p.techStack),
  features: parseArrayField(p.features),
  gallery: parseArrayField(p.gallery),
  contributors: parseArrayField(p.contributors),
  featured: Boolean(p.featured)
})

const normalizeTeamMember = (m) => ({
  ...m,
  ...resolveRecordIds(m, ['team', 'teamId', 'memberId']),
  skills: parseArrayField(m.skills)
})

/**
 * Wrapper fetch agar error jaringan offline tetap ramah untuk pengguna awam
 */
const safeFetch = async (url, options = {}) => {
  try {
    return await fetch(url, options)
  } catch (err) {
    throw createApiError(
      'Tidak dapat terhubung ke layanan saat ini. Periksa koneksi internet Anda lalu coba lagi.',
      0,
      err
    )
  }
}

export const apiService = {
  /**
   * Mengatur simulasi error jaringan untuk pengujian
   */
  setSimulateError(value) {
    simulateNetworkError = Boolean(value)
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, String(simulateNetworkError))
      }
    } catch {
      // ignore
    }
  },

  isSimulatingError() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        simulateNetworkError = window.localStorage.getItem(STORAGE_KEY) === 'true'
      }
    } catch {
      // ignore
    }
    return simulateNetworkError
  },

  getBaseUrl() {
    return BASE_URL
  },

  getMessagesEndpoint() {
    return MESSAGES_ENDPOINT
  },

  /**
   * Helper delay untuk mensimulasikan latensi jaringan HTTP
   */
  _delay(ms = 300) {
    return new Promise(resolve => setTimeout(resolve, ms))
  },

  /**
   * GET /projects
   */
  async getProjects({ search = '', category = '', memberId = null } = {}) {
    await this._delay(200)

    if (simulateNetworkError) {
      throw createApiError('Tidak dapat memuat daftar proyek saat ini. Silakan coba lagi nanti.', 500)
    }

    const response = await safeFetch(`${BASE_URL}/projects`, {
      headers: { Accept: 'application/json' }
    })

    if (!response.ok) {
      throw createApiError('Daftar proyek gagal dimuat saat ini. Silakan coba beberapa saat lagi.', response.status)
    }

    const rawData = await response.json()
    let filtered = (Array.isArray(rawData) ? rawData : []).map(normalizeProject)

    if (category && category !== 'All') {
      filtered = filtered.filter(p => p.category?.toLowerCase() === category.toLowerCase())
    }

    if (memberId) {
      filtered = filtered.filter(p => Number(p.leadMemberId) === Number(memberId))
    }

    if (search && search.trim() !== '') {
      const q = search.toLowerCase().trim()
      filtered = filtered.filter(p =>
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.summary && p.summary.toLowerCase().includes(q)) ||
        (p.techStack && p.techStack.some(t => String(t).toLowerCase().includes(q))) ||
        (p.leadMemberName && p.leadMemberName.toLowerCase().includes(q))
      )
    }

    return {
      status: 200,
      total: filtered.length,
      data: filtered,
      source: BASE_URL,
      timestamp: new Date().toISOString()
    }
  },

  /**
   * GET /projects/:id
   */
  async getProjectById(id) {
    await this._delay(200)

    if (simulateNetworkError) {
      throw createApiError('Koneksi sedang terganggu sehingga detail proyek belum dapat dimuat. Silakan coba lagi.', 503)
    }

    const response = await safeFetch(`${BASE_URL}/projects/${id}`, {
      headers: { Accept: 'application/json' }
    })
    if (response.ok) {
      const p = await response.json()
      return {
        status: 200,
        data: normalizeProject(p)
      }
    }

    // Fallback search dalam array list jika endpoint detail mengembalikan 404
    const listRes = await this.getProjects()
    const found = listRes.data.find(p => String(p.id) === String(id))
    if (!found) {
      throw createApiError('Proyek yang Anda cari tidak ditemukan atau sudah dihapus.', 404)
    }

    return {
      status: 200,
      data: found
    }
  },

  /**
   * POST /projects
   */
  async createProject(projectData) {
    await this._delay(250)

    if (simulateNetworkError) {
      throw createApiError('Proyek baru belum dapat disimpan saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(`${BASE_URL}/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(projectData)
    })

    if (!response.ok) {
      throw createApiError('Proyek baru belum dapat disimpan saat ini. Silakan coba lagi.', response.status)
    }

    const created = await response.json()
    return {
      status: response.status || 201,
      data: normalizeProject(created)
    }
  },

  /**
   * PUT /projects/:id
   */
  async updateProject(id, projectData) {
    await this._delay(250)
    assertValidId(id, 'proyek')

    if (simulateNetworkError) {
      throw createApiError('Perubahan data proyek belum dapat disimpan saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(`${BASE_URL}/projects/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(projectData)
    })

    if (!response.ok) {
      const msg =
        response.status === 404
          ? 'Data proyek ini tidak ditemukan di server sehingga belum bisa diperbarui.'
          : 'Perubahan data proyek gagal disimpan. Silakan coba lagi.'
      throw createApiError(msg, response.status)
    }

    const updated = await response.json()
    return {
      status: 200,
      data: normalizeProject(updated)
    }
  },

  /**
   * DELETE /projects/:id
   */
  async deleteProject(id) {
    await this._delay(250)
    assertValidId(id, 'proyek')

    if (simulateNetworkError) {
      throw createApiError('Proyek belum dapat dihapus saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(`${BASE_URL}/projects/${id}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' }
    })

    if (!response.ok) {
      const msg =
        response.status === 404
          ? 'Data proyek ini tidak ditemukan atau sudah terhapus sebelumnya.'
          : 'Proyek gagal dihapus. Silakan coba lagi.'
      throw createApiError(msg, response.status)
    }

    return {
      status: 200,
      success: true,
      id: normalizeId(id)
    }
  },

  /**
   * GET /projects/featured
   */
  async getFeaturedProjects() {
    const res = await this.getProjects()
    const featured = res.data.filter(p => p.featured)
    return {
      status: 200,
      data: featured.length > 0 ? featured : res.data.slice(0, 3)
    }
  },

  /**
   * GET /team
   */
  async getTeamMembers() {
    await this._delay(200)

    if (simulateNetworkError) {
      throw createApiError('Tidak dapat memuat daftar anggota tim saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(`${BASE_URL}/team`, {
      headers: { Accept: 'application/json' }
    })
    if (!response.ok) {
      throw createApiError('Daftar anggota tim gagal dimuat saat ini. Silakan coba lagi.', response.status)
    }

    const rawData = await response.json()
    const members = (Array.isArray(rawData) ? rawData : []).map(normalizeTeamMember)

    return {
      status: 200,
      total: members.length,
      data: members,
      source: BASE_URL
    }
  },

  /**
   * GET /team/:id
   */
  async getTeamMemberById(id) {
    await this._delay(200)

    if (simulateNetworkError) {
      throw createApiError('Profil anggota belum dapat dimuat karena kendala koneksi. Silakan coba lagi.', 500)
    }

    const membersRes = await this.getTeamMembers()
    const member = membersRes.data.find(m => String(m.id) === String(id))
    if (!member) {
      throw createApiError('Profil anggota tim tidak ditemukan atau sudah tidak tersedia.', 404)
    }

    return {
      status: 200,
      data: member
    }
  },

  /**
   * POST /team
   */
  async createTeamMember(memberData) {
    await this._delay(250)

    if (simulateNetworkError) {
      throw createApiError('Data anggota baru belum dapat disimpan saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(`${BASE_URL}/team`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(memberData)
    })

    if (!response.ok) {
      throw createApiError('Data anggota baru belum dapat disimpan saat ini. Silakan coba lagi.', response.status)
    }

    const created = await response.json()
    return {
      status: response.status || 201,
      data: normalizeTeamMember(created)
    }
  },

  /**
   * PUT /team/:id
   */
  async updateTeamMember(id, memberData) {
    await this._delay(250)
    assertValidId(id, 'anggota')

    if (simulateNetworkError) {
      throw createApiError('Perubahan profil anggota belum dapat disimpan saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(`${BASE_URL}/team/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(memberData)
    })

    if (!response.ok) {
      const msg =
        response.status === 404
          ? 'Data anggota ini tidak ditemukan di server sehingga belum bisa diperbarui.'
          : 'Perubahan profil anggota gagal disimpan. Silakan coba lagi.'
      throw createApiError(msg, response.status)
    }

    const updated = await response.json()
    return {
      status: 200,
      data: normalizeTeamMember(updated)
    }
  },

  /**
   * DELETE /team/:id
   */
  async deleteTeamMember(id) {
    await this._delay(250)
    assertValidId(id, 'anggota')

    if (simulateNetworkError) {
      throw createApiError('Profil anggota belum dapat dihapus saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(`${BASE_URL}/team/${id}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' }
    })

    if (!response.ok) {
      const msg =
        response.status === 404
          ? 'Data anggota ini tidak ditemukan atau sudah terhapus sebelumnya.'
          : 'Profil anggota gagal dihapus. Silakan coba lagi.'
      throw createApiError(msg, response.status)
    }

    return {
      status: 200,
      success: true,
      id: normalizeId(id)
    }
  },

  /**
   * GET /messages
   */
  async getMessages() {
    await this._delay(200)

    if (simulateNetworkError) {
      throw createApiError('Pesan masuk belum dapat dimuat saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(MESSAGES_ENDPOINT, {
      headers: { Accept: 'application/json' }
    })

    if (!response.ok) {
      throw createApiError('Pesan masuk gagal dimuat saat ini. Silakan coba lagi.', response.status)
    }

    const rawData = await response.json()
    const messages = (Array.isArray(rawData) ? rawData : [])
      .map(msg => ({
        ...msg,
        ...resolveRecordIds(msg, ['messages', 'messageId'])
      }))
      .sort((a, b) => {
        const ta = Date.parse(a.submittedAt || 0) || 0
        const tb = Date.parse(b.submittedAt || 0) || 0
        return tb - ta
      })

    return {
      status: 200,
      total: messages.length,
      data: messages
    }
  },

  /**
   * DELETE /messages/:id
   */
  async deleteMessage(id) {
    await this._delay(200)
    assertValidId(id, 'pesan')

    if (simulateNetworkError) {
      throw createApiError('Pesan belum dapat dihapus saat ini. Silakan coba lagi.', 500)
    }

    const response = await safeFetch(`${MESSAGES_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' }
    })

    if (!response.ok) {
      throw createApiError('Pesan gagal dihapus saat ini. Silakan coba lagi.', response.status)
    }

    return {
      status: 200,
      success: true,
      id
    }
  },

  /**
   * POST /messages
   */
  async submitContact(formData) {
    await this._delay(400)

    if (simulateNetworkError) {
      throw createApiError('Pesan Anda belum dapat dikirim saat ini. Silakan coba beberapa saat lagi.', 500)
    }

    if (!formData.name || !formData.email || !formData.message) {
      throw createApiError('Mohon lengkapi semua bidang yang wajib diisi.', 400)
    }

    const submittedAt = new Date().toISOString()
    const payload = {
      ...formData,
      submittedAt
    }

    const response = await safeFetch(MESSAGES_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      const msg =
        response.status === 404
          ? 'Layanan penerima pesan belum aktif saat ini. Silakan coba lagi nanti.'
          : 'Pesan Anda gagal dikirim saat ini. Silakan coba beberapa saat lagi.'
      throw createApiError(msg, response.status)
    }

    const savedRecord = await response.json()

    return {
      status: response.status || 201,
      success: true,
      message: `Terima kasih, ${formData.name}! Pesan Anda telah berhasil terkirim.`,
      receivedData: savedRecord
    }
  }
}
