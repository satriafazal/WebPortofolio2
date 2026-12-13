import { defineStore } from 'pinia'
import { apiService } from '@/services/api'

export const useProjectStore = defineStore('projects', {
  state: () => ({
    projects: [],
    featuredProjects: [],
    currentProject: null,
    loading: false,
    featuredLoading: false,
    detailLoading: false,
    error: null,
    featuredError: null,
    detailError: null,
    searchQuery: '',
    selectedCategory: 'All',
    selectedMemberId: null
  }),

  getters: {
    /**
     * Daftar kategori dinamis dari data proyek MockAPI (selalu diawali 'All')
     */
    categories: (state) => {
      const seen = new Set(['all'])
      const list = ['All']

      for (const project of state.projects) {
        const raw = typeof project?.category === 'string' ? project.category.trim() : ''
        if (!raw) continue
        const key = raw.toLowerCase()
        if (!seen.has(key)) {
          seen.add(key)
          list.push(raw)
        }
      }

      return list
    },
    /**
     * Filter proyek reaktif berdasarkan query pencarian dan kategori
     */
    filteredProjects: (state) => {
      let result = state.projects

      if (state.selectedCategory && state.selectedCategory !== 'All') {
        const targetCategory = state.selectedCategory.trim().toLowerCase()
        result = result.filter(
          p => (p.category || '').trim().toLowerCase() === targetCategory
        )
      }

      if (state.selectedMemberId) {
        result = result.filter(
          p => Number(p.leadMemberId) === Number(state.selectedMemberId)
        )
      }

      if (state.searchQuery && state.searchQuery.trim() !== '') {
        const q = state.searchQuery.toLowerCase().trim()
        result = result.filter(
          p =>
            (p.title || '').toLowerCase().includes(q) ||
            (p.summary || '').toLowerCase().includes(q) ||
            (p.leadMemberName || '').toLowerCase().includes(q) ||
            (Array.isArray(p.techStack) && p.techStack.some(t => String(t).toLowerCase().includes(q)))
        )
      }

      return result
    },

    isEmpty: (state) => {
      return !state.loading && !state.error && state.filteredProjects.length === 0
    },

    totalProjectsCount: (state) => state.projects.length
  },

  actions: {
    /**
     * Mengambil seluruh proyek dari MockAPI
     */
    async fetchProjects() {
      this.loading = true
      this.error = null
      try {
        const res = await apiService.getProjects()
        this.projects = res.data || []
        const hasSelected = this.categories.some(
          c => c.toLowerCase() === (this.selectedCategory || 'All').toLowerCase()
        )
        if (!hasSelected) {
          this.selectedCategory = 'All'
        }
      } catch (err) {
        this.projects = []
        this.error = err.message || 'Gagal memuat daftar proyek dari server.'
      } finally {
        this.loading = false
      }
    },

    /**
     * Mengambil proyek pilihan untuk Home Page
     */
    async fetchFeaturedProjects() {
      this.featuredLoading = true
      this.featuredError = null
      try {
        const res = await apiService.getFeaturedProjects()
        this.featuredProjects = res.data || []
      } catch (err) {
        this.featuredProjects = []
        this.featuredError = err.message || 'Gagal memuat highlight proyek pilihan.'
        console.error('Error fetching featured projects:', err)
      } finally {
        this.featuredLoading = false
      }
    },

    /**
     * Mengambil detail proyek berdasarkan ID
     */
    async fetchProjectById(id) {
      this.detailLoading = true
      this.detailError = null
      this.currentProject = null
      try {
        const res = await apiService.getProjectById(id)
        this.currentProject = res.data
      } catch (err) {
        this.detailError = err.message || 'Gagal mengambil detail proyek.'
      } finally {
        this.detailLoading = false
      }
    },

    setSearchQuery(query) {
      this.searchQuery = query
    },

    setSelectedCategory(category) {
      this.selectedCategory = category
    },

    setSelectedMemberId(memberId) {
      this.selectedMemberId = memberId ? Number(memberId) : null
    },

    resetFilters() {
      this.searchQuery = ''
      this.selectedCategory = 'All'
      this.selectedMemberId = null
    }
  }
})
