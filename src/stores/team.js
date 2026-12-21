import { defineStore } from 'pinia'
import { apiService } from '@/services/api'

export const useTeamStore = defineStore('team', {
  state: () => ({
    members: [],
    currentMember: null,
    loading: false,
    detailLoading: false,
    mutating: false,
    error: null,
    detailError: null,
    mutationError: null
  }),

  getters: {
    getMemberById: (state) => (id) => {
      return state.members.find(m => Number(m.id) === Number(id))
    },
    totalMembers: (state) => state.members.length
  },

  actions: {
    async fetchMembers(options = {}) {
      const force = typeof options === 'boolean' ? options : Boolean(options?.force)
      if (!force && this.members.length > 0 && !this.error) return
      this.loading = true
      this.error = null
      try {
        const res = await apiService.getTeamMembers()
        this.members = res.data || []
      } catch (err) {
        this.members = []
        this.error = err.message || 'Gagal memuat profil anggota tim dari API.'
      } finally {
        this.loading = false
      }
    },

    async fetchMemberById(id, options = {}) {
      const force = typeof options === 'boolean' ? options : Boolean(options?.force)
      this.detailLoading = true
      this.detailError = null
      this.currentMember = null
      try {
        const cached = !force ? this.getMemberById(id) : null
        if (cached) {
          this.currentMember = cached
        } else {
          const res = await apiService.getTeamMemberById(id)
          this.currentMember = res.data
        }
      } catch (err) {
        this.detailError = err.message || 'Gagal memuat profil anggota dari API.'
      } finally {
        this.detailLoading = false
      }
    },

    async createMember(memberData) {
      this.mutating = true
      this.mutationError = null
      try {
        const res = await apiService.createTeamMember(memberData)
        if (res.data) {
          this.members.push(res.data)
        }
        return res.data
      } catch (err) {
        this.mutationError = err.message || 'Gagal menambahkan anggota tim.'
        throw err
      } finally {
        this.mutating = false
      }
    },

    async updateMember(id, memberData, recordKey = null) {
      this.mutating = true
      this.mutationError = null
      const matchesTarget = (m) => {
        if (recordKey) {
          const currentKey = m._recordKey || (m.id !== undefined ? `id:${m.id}` : undefined)
          return currentKey === recordKey
        }
        return String(m._apiId ?? m.id) === String(id)
      }
      try {
        const res = await apiService.updateTeamMember(id, memberData)
        const updated = res.data
        const idx = this.members.findIndex(matchesTarget)
        if (idx !== -1 && updated) {
          this.members[idx] = updated
        }
        if (this.currentMember && matchesTarget(this.currentMember)) {
          this.currentMember = updated
        }
        return updated
      } catch (err) {
        this.mutationError = err.message || 'Gagal memperbarui profil anggota.'
        throw err
      } finally {
        this.mutating = false
      }
    },

    async deleteMember(id, recordKey = null) {
      this.mutating = true
      this.mutationError = null
      const matchesTarget = (m) => {
        if (recordKey) {
          const currentKey = m._recordKey || (m.id !== undefined ? `id:${m.id}` : undefined)
          return currentKey === recordKey
        }
        return String(m._apiId ?? m.id) === String(id)
      }
      try {
        await apiService.deleteTeamMember(id)
        this.members = this.members.filter(m => !matchesTarget(m))
        if (this.currentMember && matchesTarget(this.currentMember)) {
          this.currentMember = null
        }
      } catch (err) {
        this.mutationError = err.message || 'Gagal menghapus anggota tim.'
        throw err
      } finally {
        this.mutating = false
      }
    }
  }
})
