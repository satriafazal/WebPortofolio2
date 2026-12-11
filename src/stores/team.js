import { defineStore } from 'pinia'
import { apiService } from '@/services/api'

export const useTeamStore = defineStore('team', {
  state: () => ({
    members: [],
    currentMember: null,
    loading: false,
    detailLoading: false,
    error: null,
    detailError: null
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
    }
  }
})
