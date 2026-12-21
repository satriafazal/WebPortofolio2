<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '@/stores/projects'
import { useTeamStore } from '@/stores/team'
import { apiService } from '@/services/api'
import { adminAuth } from '@/utils/adminAuth'
import { initTheme, toggleTheme } from '@/utils/theme'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import SearchBar from '@/components/common/SearchBar.vue'
import ToastNotification from '@/components/common/ToastNotification.vue'
import StateLoading from '@/components/common/StateLoading.vue'
import StateError from '@/components/common/StateError.vue'
import StateEmpty from '@/components/common/StateEmpty.vue'

const router = useRouter()
const projectStore = useProjectStore()
const teamStore = useTeamStore()

const activeTab = ref('projects') // 'projects' | 'team' | 'messages'
const searchQuery = ref('')
const projectByMemberId = ref('')
const isDark = ref(false)

// Messages local state
const messages = ref([])
const messagesLoading = ref(false)
const messagesError = ref('')
const deletingMessage = ref(false)

// Global floating toast notification with auto-dismiss timer
const feedback = ref(null) // { id: number, type: 'success' | 'error', title: string, message: string }

const showFeedback = (type, title, message) => {
  feedback.value = { id: Date.now(), type, title, message }
}

const fetchMessages = async () => {
  messagesLoading.value = true
  messagesError.value = ''
  try {
    const res = await apiService.getMessages()
    messages.value = res.data || []
  } catch (err) {
    messages.value = []
    messagesError.value = err?.message || 'Gagal memuat pesan masuk.'
  } finally {
    messagesLoading.value = false
  }
}

const fetchAllData = () => {
  projectStore.fetchProjects()
  teamStore.fetchMembers({ force: true })
  fetchMessages()
}

const onSimulateErrorChanged = () => {
  fetchAllData()
}

onMounted(() => {
  isDark.value = initTheme()
  fetchAllData()
  if (typeof window !== 'undefined') {
    window.addEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

const handleToggleTheme = () => {
  isDark.value = toggleTheme()
}

const handleLogout = () => {
  adminAuth.logout()
  router.replace('/login')
}

watch(activeTab, () => {
  searchQuery.value = ''
  projectByMemberId.value = ''
})

const searchPlaceholder = computed(() => {
  if (activeTab.value === 'projects') return 'Cari proyek, kategori, atau pembuat...'
  if (activeTab.value === 'team') return 'Cari anggota, role, atau keahlian...'
  return 'Cari pengirim, subjek, atau pesan...'
})

const projectCountByMember = computed(() => {
  const counts = {}
  for (const p of projectStore.projects) {
    const key = String(p.leadMemberId || '')
    if (key) counts[key] = (counts[key] || 0) + 1
  }
  return counts
})

const displayedProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const memberFilter = projectByMemberId.value

  return projectStore.projects.filter((p) => {
    const matchesMember = !memberFilter || String(p.leadMemberId) === String(memberFilter)
    if (!matchesMember) return false
    if (!q) return true
    const tech = Array.isArray(p.techStack) ? p.techStack.join(' ').toLowerCase() : ''
    return (
      (p.title || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.status || '').toLowerCase().includes(q) ||
      (p.summary || '').toLowerCase().includes(q) ||
      (p.leadMemberName || '').toLowerCase().includes(q) ||
      tech.includes(q) ||
      String(p.id).includes(q)
    )
  })
})

const displayedMembers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return teamStore.members.filter((m) => {
    if (!q) return true
    const skills = Array.isArray(m.skills) ? m.skills.join(' ').toLowerCase() : ''
    return (
      (m.name || '').toLowerCase().includes(q) ||
      (m.role || '').toLowerCase().includes(q) ||
      (m.email || '').toLowerCase().includes(q) ||
      skills.includes(q) ||
      String(m.id).includes(q)
    )
  })
})

const displayedMessages = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return messages.value.filter((msg) => {
    if (!q) return true
    return (
      (msg.name || '').toLowerCase().includes(q) ||
      (msg.email || '').toLowerCase().includes(q) ||
      (msg.subject || '').toLowerCase().includes(q) ||
      (msg.message || '').toLowerCase().includes(q)
    )
  })
})

const resetFilters = () => {
  searchQuery.value = ''
  projectByMemberId.value = ''
}

// ==================== PAGINATION (6 ITEMS PER PAGE) ====================
const ITEMS_PER_PAGE = 6
const currentPage = ref(1)

watch([activeTab, searchQuery, projectByMemberId], () => {
  currentPage.value = 1
})

const activeItems = computed(() => {
  if (activeTab.value === 'projects') return displayedProjects.value
  if (activeTab.value === 'team') return displayedMembers.value
  return displayedMessages.value
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(activeItems.value.length / ITEMS_PER_PAGE))
)

const safePage = computed(() =>
  Math.min(Math.max(1, currentPage.value), totalPages.value)
)

const paginatedProjects = computed(() => {
  const start = (safePage.value - 1) * ITEMS_PER_PAGE
  return displayedProjects.value.slice(start, start + ITEMS_PER_PAGE)
})

const paginatedMembers = computed(() => {
  const start = (safePage.value - 1) * ITEMS_PER_PAGE
  return displayedMembers.value.slice(start, start + ITEMS_PER_PAGE)
})

const paginatedMessages = computed(() => {
  const start = (safePage.value - 1) * ITEMS_PER_PAGE
  return displayedMessages.value.slice(start, start + ITEMS_PER_PAGE)
})

const isCurrentTabReady = computed(() => {
  if (activeTab.value === 'projects') return !projectStore.loading && !projectStore.error && displayedProjects.value.length > 0
  if (activeTab.value === 'team') return !teamStore.loading && !teamStore.error && displayedMembers.value.length > 0
  return !messagesLoading.value && !messagesError.value && displayedMessages.value.length > 0
})

const goToPage = (page) => {
  const target = Math.min(Math.max(1, page), totalPages.value)
  if (target === safePage.value) return
  currentPage.value = target
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// ==================== PROJECT FORM (CREATE / EDIT) ====================
const showProjectModal = ref(false)
const editingProjectId = ref(null)
const editingProjectKey = ref(null)
const projectForm = reactive({
  title: '',
  category: 'Web Application',
  status: 'Completed',
  leadMemberId: '',
  summary: '',
  description: '',
  featuresText: '',
  techStackText: '',
  galleryText: '',
  githubUrl: '',
  liveUrl: '',
  featured: false
})
const projectErrors = reactive({
  title: '',
  category: '',
  summary: '',
  description: ''
})

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')

const openCreateProject = () => {
  editingProjectId.value = null
  editingProjectKey.value = null
  projectForm.title = ''
  projectForm.category = 'Web Application'
  projectForm.status = ''
  projectForm.leadMemberId = teamStore.members[0]?.id ? String(teamStore.members[0].id) : ''
  projectForm.summary = ''
  projectForm.description = ''
  projectForm.featuresText = ''
  projectForm.techStackText = ''
  projectForm.galleryText = ''
  projectForm.githubUrl = ''
  projectForm.liveUrl = ''
  projectForm.featured = false
  Object.keys(projectErrors).forEach(k => { projectErrors[k] = '' })
  showProjectModal.value = true
}

const openEditProject = (proj) => {
  editingProjectId.value = proj._apiId ?? proj.id
  editingProjectKey.value = proj._recordKey || null
  projectForm.title = proj.title || ''
  projectForm.category = proj.category || 'Web Application'
  projectForm.status = proj.status || 'Completed'
  projectForm.leadMemberId = proj.leadMemberId ? String(proj.leadMemberId) : ''
  projectForm.summary = proj.summary || ''
  projectForm.description = proj.description || ''
  projectForm.featuresText = Array.isArray(proj.features) ? proj.features.join('\n') : ''
  projectForm.techStackText = Array.isArray(proj.techStack) ? proj.techStack.join(', ') : ''
  projectForm.galleryText = Array.isArray(proj.gallery) ? proj.gallery.filter(Boolean).join('\n') : ''
  projectForm.githubUrl = proj.githubUrl || ''
  projectForm.liveUrl = proj.liveUrl || ''
  projectForm.featured = Boolean(proj.featured)
  Object.keys(projectErrors).forEach(k => { projectErrors[k] = '' })
  showProjectModal.value = true
}

const validateProjectForm = () => {
  projectErrors.title = projectForm.title.trim().length >= 3 ? '' : 'Judul proyek minimal 3 karakter.'
  projectErrors.category = projectForm.category.trim() ? '' : 'Kategori proyek wajib diisi.'
  projectErrors.summary = projectForm.summary.trim().length >= 10 ? '' : 'Tujuan / ringkasan proyek minimal 10 karakter.'
  projectErrors.description = projectForm.description.trim().length >= 10 ? '' : 'Latar belakang / deskripsi proyek minimal 10 karakter.'
  return !projectErrors.title && !projectErrors.category && !projectErrors.summary && !projectErrors.description
}

const handleSaveProject = async () => {
  if (!validateProjectForm()) return

  const leadMember = teamStore.members.find(m => String(m.id) === String(projectForm.leadMemberId))
  const leadId = leadMember ? Number(leadMember.id) : (Number(projectForm.leadMemberId) || 1)
  const leadName = leadMember?.name || 'Kelompok 2'

  const features = projectForm.featuresText
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)
  const techStack = projectForm.techStackText
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
  const gallery = projectForm.galleryText
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)

  const payload = {
    title: projectForm.title.trim(),
    slug: slugify(projectForm.title),
    category: projectForm.category.trim(),
    status: projectForm.status.trim() || 'Completed',
    summary: projectForm.summary.trim(),
    description: projectForm.description.trim(),
    features,
    techStack,
    thumbnail: gallery[0] || '',
    gallery,
    leadMemberId: leadId,
    leadMemberName: leadName,
    contributors: [{ name: leadName, role: leadMember?.role || 'Web Developer' }],
    githubUrl: projectForm.githubUrl.trim(),
    liveUrl: projectForm.liveUrl.trim(),
    featured: Boolean(projectForm.featured)
  }

  try {
    if (editingProjectId.value !== null) {
      await projectStore.updateProject(editingProjectId.value, payload, editingProjectKey.value)
      showFeedback('success', 'Proyek Diperbarui', `Perubahan pada "${payload.title}" berhasil disimpan.`)
    } else {
      await projectStore.createProject(payload)
      showFeedback('success', 'Proyek Ditambahkan', `Proyek "${payload.title}" berhasil ditambahkan.`)
    }
    showProjectModal.value = false
  } catch (err) {
    showFeedback('error', 'Gagal Menyimpan Proyek', err?.message || 'Terjadi kendala saat menyimpan data proyek. Silakan coba lagi.')
  }
}

// ==================== TEAM FORM (CREATE / EDIT) ====================
const showMemberModal = ref(false)
const editingMemberId = ref(null)
const editingMemberKey = ref(null)
const memberForm = reactive({
  name: '',
  role: '',
  bio: '',
  skillsText: '',
  contribution: '',
  email: '',
  github: '',
  linkedin: '',
  avatar: ''
})
const memberErrors = reactive({
  name: '',
  role: ''
})

const openCreateMember = () => {
  editingMemberId.value = null
  editingMemberKey.value = null
  memberForm.name = ''
  memberForm.role = 'Mahasiswa Telkom University | Web Developer'
  memberForm.bio = ''
  memberForm.skillsText = ''
  memberForm.contribution = ''
  memberForm.email = ''
  memberForm.github = ''
  memberForm.linkedin = ''
  memberForm.avatar = ''
  memberErrors.name = ''
  memberErrors.role = ''
  showMemberModal.value = true
}

const openEditMember = (member) => {
  editingMemberId.value = member._apiId ?? member.id
  editingMemberKey.value = member._recordKey || null
  memberForm.name = member.name || ''
  memberForm.role = member.role || ''
  memberForm.bio = member.bio || ''
  memberForm.skillsText = Array.isArray(member.skills) ? member.skills.join(', ') : ''
  memberForm.contribution = member.contribution || ''
  memberForm.email = member.email || ''
  memberForm.github = member.github || ''
  memberForm.linkedin = member.linkedin || ''
  memberForm.avatar = member.avatar || ''
  memberErrors.name = ''
  memberErrors.role = ''
  showMemberModal.value = true
}

const validateMemberForm = () => {
  memberErrors.name = memberForm.name.trim().length >= 2 ? '' : 'Nama anggota minimal 2 karakter.'
  memberErrors.role = memberForm.role.trim() ? '' : 'Role / peran anggota wajib diisi.'
  return !memberErrors.name && !memberErrors.role
}

const handleSaveMember = async () => {
  if (!validateMemberForm()) return

  const payload = {
    name: memberForm.name.trim(),
    role: memberForm.role.trim(),
    bio: memberForm.bio.trim(),
    skills: memberForm.skillsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean),
    contribution: memberForm.contribution.trim(),
    email: memberForm.email.trim(),
    github: memberForm.github.trim(),
    linkedin: memberForm.linkedin.trim(),
    avatar: memberForm.avatar.trim()
  }

  try {
    if (editingMemberId.value !== null) {
      await teamStore.updateMember(editingMemberId.value, payload, editingMemberKey.value)
      showFeedback('success', 'Profil Anggota Diperbarui', `Profil "${payload.name}" berhasil diperbarui.`)
    } else {
      await teamStore.createMember(payload)
      showFeedback('success', 'Anggota Ditambahkan', `Anggota "${payload.name}" berhasil ditambahkan.`)
    }
    showMemberModal.value = false
  } catch (err) {
    showFeedback('error', 'Gagal Menyimpan Anggota', err?.message || 'Terjadi kendala saat menyimpan data anggota. Silakan coba lagi.')
  }
}

// ==================== DELETE CONFIRMATION MODAL ====================
const deleteTarget = ref(null) // { kind: 'project' | 'member' | 'message', id: string|number, label: string, recordKey?: string|null }

const requestDelete = (kind, id, label, recordKey = null) => {
  deleteTarget.value = { kind, id, label, recordKey }
}

const isDeleting = computed(() =>
  projectStore.mutating || teamStore.mutating || deletingMessage.value
)

const confirmDelete = async () => {
  if (!deleteTarget.value) return
  const { kind, id, label, recordKey } = deleteTarget.value

  try {
    if (kind === 'project') {
      await projectStore.deleteProject(id, recordKey)
      showFeedback('success', 'Proyek Dihapus', `Proyek "${label}" berhasil dihapus.`)
    } else if (kind === 'member') {
      await teamStore.deleteMember(id, recordKey)
      showFeedback('success', 'Anggota Dihapus', `Profil "${label}" berhasil dihapus.`)
    } else if (kind === 'message') {
      deletingMessage.value = true
      await apiService.deleteMessage(id)
      messages.value = messages.value.filter((m) => {
        if (recordKey) {
          const currentKey = m._recordKey || (m.id !== undefined ? `id:${m.id}` : undefined)
          return currentKey !== recordKey
        }
        return String(m._apiId ?? m.id) !== String(id)
      })
      showFeedback('success', 'Pesan Dihapus', `Pesan dari "${label}" berhasil dihapus.`)
    }
    deleteTarget.value = null
  } catch (err) {
    showFeedback('error', 'Gagal Menghapus Data', err?.message || 'Terjadi kendala saat menghapus data. Silakan coba lagi.')
    deleteTarget.value = null
  } finally {
    deletingMessage.value = false
  }
}

const formatDate = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })
}
</script>

<template>
  <div class="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-12 space-y-6 sm:space-y-8">
    <!-- Top Dashboard Header -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-3">
          <router-link
            to="/"
            class="inline-block font-sans font-bold text-base tracking-tight text-ink dark:text-canvas hover:opacity-80 transition"
          >
            KELOMPOK 2
          </router-link>

          <button
            type="button"
            class="md:hidden p-2 rounded-full bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)] text-ink-muted hover:text-ink dark:hover:text-canvas transition-colors cursor-pointer"
            aria-label="Toggle Theme Mobile"
            @click="handleToggleTheme"
          >
            <svg v-if="!isDark" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
            <svg v-else class="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </button>
        </div>

        <h1 class="text-[28px] sm:text-4xl font-sans font-medium tracking-tightest leading-tight text-ink dark:text-canvas">
          Kelola Data <span class="font-serif italic font-normal text-[1.1em]">Tim &amp; Proyek</span>
        </h1>
      </div>

      <div class="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
        <button
          type="button"
          class="hidden md:inline-flex p-2 rounded-full bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)] text-ink-muted hover:text-ink dark:hover:text-canvas transition-colors cursor-pointer"
          aria-label="Toggle Theme"
          @click="handleToggleTheme"
        >
          <svg v-if="!isDark" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
          <svg v-else class="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </button>
        <BaseButton to="/" variant="outline" size="sm" class="w-full sm:w-auto whitespace-nowrap !px-2.5 sm:!px-4">
          <span>Lihat Web<span class="hidden sm:inline"> Publik</span></span>
        </BaseButton>
        <BaseButton variant="secondary" size="sm" class="w-full sm:w-auto whitespace-nowrap !px-2.5 sm:!px-4" @click="fetchAllData">
          <span>Muat Ulang<span class="hidden sm:inline"> Data</span></span>
        </BaseButton>
        <BaseButton variant="danger" size="sm" class="w-full sm:w-auto whitespace-nowrap !px-2.5 sm:!px-4" @click="handleLogout">
          Keluar
        </BaseButton>
      </div>
    </div>

    <!-- Sticky Tabs Switcher & Create Action -->
    <div
      class="sticky top-0 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-3 bg-transparent backdrop-blur-md border-b border-[var(--color-border)] transition-colors duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4"
    >
      <div
        role="tablist"
        aria-label="Kategori data CRUD"
        class="w-full sm:w-auto grid grid-cols-3 sm:inline-flex items-center gap-1 bg-surface-subtle dark:bg-[#1A1C21] p-1 rounded-full border border-[var(--color-border)]"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'projects'"
          class="inline-flex items-center justify-center gap-1 px-2 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
          :class="activeTab === 'projects'
            ? 'bg-white dark:bg-[#252830] text-ink dark:text-canvas font-semibold shadow-subtle'
            : 'text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas'"
          @click="activeTab = 'projects'"
        >
          <span>Proyek</span>
          <span class="opacity-75">({{ projectStore.projects.length }})</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'team'"
          class="inline-flex items-center justify-center gap-1 px-2 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
          :class="activeTab === 'team'
            ? 'bg-white dark:bg-[#252830] text-ink dark:text-canvas font-semibold shadow-subtle'
            : 'text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas'"
          @click="activeTab = 'team'"
        >
          <span>Anggota<span class="hidden sm:inline"> Tim</span></span>
          <span class="opacity-75">({{ teamStore.members.length }})</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'messages'"
          class="inline-flex items-center justify-center gap-1 px-2 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
          :class="activeTab === 'messages'
            ? 'bg-white dark:bg-[#252830] text-ink dark:text-canvas font-semibold shadow-subtle'
            : 'text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas'"
          @click="activeTab = 'messages'"
        >
          <span>Pesan<span class="hidden sm:inline"> Masuk</span></span>
          <span class="opacity-75">({{ messages.length }})</span>
        </button>
      </div>

      <BaseButton
        v-if="activeTab === 'projects'"
        variant="primary"
        size="sm"
        class="w-full sm:w-auto"
        @click="openCreateProject"
      >
        + Tambah Proyek
      </BaseButton>
      <BaseButton
        v-else-if="activeTab === 'team'"
        variant="primary"
        size="sm"
        class="w-full sm:w-auto"
        @click="openCreateMember"
      >
        + Tambah Anggota
      </BaseButton>
    </div>

    <!-- Search & Project By Toolbar -->
    <div class="space-y-4">
      <SearchBar
        v-model="searchQuery"
        :placeholder="searchPlaceholder"
      />

      <div
        v-if="activeTab === 'projects' && teamStore.members.length > 0"
        class="flex flex-col sm:flex-row sm:items-center gap-2.5"
      >
        <span class="text-[11px] font-mono uppercase tracking-wider text-ink-muted shrink-0">
          Project by
        </span>

        <div
          role="group"
          aria-label="Filter Project by Anggota"
          class="flex items-center gap-2 overflow-x-auto p-1 -m-1 scrollbar-none"
        >
          <button
            type="button"
            :aria-pressed="!projectByMemberId"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all duration-150 cursor-pointer border select-none active:scale-95"
            :class="!projectByMemberId
              ? 'bg-ink text-canvas dark:bg-canvas dark:text-ink border-ink dark:border-canvas shadow-subtle'
              : 'bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas border-[var(--color-border)] hover:border-ink/20 dark:hover:border-white/25'"
            @click="projectByMemberId = ''"
          >
            <span>Semua</span>
            <span class="font-mono text-[10px] opacity-70">{{ projectStore.projects.length }}</span>
          </button>

          <button
            v-for="m in teamStore.members"
            :key="m.id"
            type="button"
            :aria-pressed="projectByMemberId === String(m.id)"
            class="inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1 text-xs font-medium rounded-full whitespace-nowrap transition-all duration-150 cursor-pointer border select-none active:scale-95"
            :class="projectByMemberId === String(m.id)
              ? 'bg-ink text-canvas dark:bg-canvas dark:text-ink border-ink dark:border-canvas shadow-subtle'
              : 'bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas border-[var(--color-border)] hover:border-ink/20 dark:hover:border-white/25'"
            @click="projectByMemberId = projectByMemberId === String(m.id) ? '' : String(m.id)"
          >
            <span
              class="w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] font-semibold shrink-0"
              :class="projectByMemberId === String(m.id)
                ? 'bg-canvas/20 text-canvas dark:bg-ink/15 dark:text-ink'
                : 'bg-ink/10 text-ink dark:bg-white/10 dark:text-canvas'"
            >
              {{ (m.name || '?').charAt(0).toUpperCase() }}
            </span>
            <span>{{ m.name }}</span>
            <span class="font-mono text-[10px] opacity-70">{{ projectCountByMember[String(m.id)] || 0 }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 1: PROJECTS ==================== -->
    <section v-if="activeTab === 'projects'" class="space-y-4">
      <StateError
        v-if="projectStore.error"
        title="Gagal Memuat Daftar Proyek"
        :message="projectStore.error"
        @retry="projectStore.fetchProjects()"
      />

      <StateLoading v-else-if="projectStore.loading" :count="3" type="card" />

      <StateEmpty
        v-else-if="projectStore.projects.length === 0"
        title="Belum Ada Proyek"
        description="Tambahkan proyek pertama menggunakan tombol + Tambah Proyek."
        action-text="+ Tambah Proyek"
        @action="openCreateProject"
      />

      <StateEmpty
        v-else-if="displayedProjects.length === 0"
        title="Proyek Tidak Ditemukan"
        description="Tidak ada proyek yang sesuai dengan filter pencarian atau pengembang yang dipilih."
        action-text="Reset Filter"
        @action="resetFilters"
      />

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="proj in paginatedProjects"
          :key="proj._recordKey || proj.id"
          class="bg-surface dark:bg-[#181A20] rounded-card border border-[var(--color-border)] p-4 sm:p-6 shadow-card flex flex-col justify-between gap-4"
        >
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <BaseBadge variant="neutral">{{ proj.category || 'Tanpa Kategori' }}</BaseBadge>
                <span class="text-[11px] font-mono text-ink-muted">ID #{{ proj.id }}</span>
              </div>
              <span v-if="proj.status" class="text-xs font-sans text-success font-medium">{{ proj.status }}</span>
            </div>

            <h2 class="text-base sm:text-lg font-sans font-semibold text-ink dark:text-canvas text-safe">
              {{ proj.title }}
            </h2>

            <p class="text-xs text-ink-muted line-clamp-2 leading-relaxed">
              {{ proj.summary }}
            </p>

            <div class="text-[11px] font-sans text-ink-muted">
              Pengembang: <span class="text-ink dark:text-canvas font-medium">{{ proj.leadMemberName || '-' }}</span>
            </div>
          </div>

          <div class="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-2">
            <router-link
              :to="`/projects/${proj.id}`"
              class="text-xs font-sans text-ink-muted hover:text-ink dark:hover:text-canvas hover:underline"
            >
              Lihat Halaman Detail &rarr;
            </router-link>

            <div class="flex items-center gap-2">
              <BaseButton variant="secondary" size="sm" @click="openEditProject(proj)">
                Edit
              </BaseButton>
              <BaseButton variant="danger" size="sm" @click="requestDelete('project', proj._apiId ?? proj.id, proj.title, proj._recordKey || null)">
                Hapus
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== TAB 2: TEAM MEMBERS ==================== -->
    <section v-else-if="activeTab === 'team'" class="space-y-4">
      <StateError
        v-if="teamStore.error"
        title="Gagal Memuat Anggota Tim"
        :message="teamStore.error"
        @retry="teamStore.fetchMembers({ force: true })"
      />

      <StateLoading v-else-if="teamStore.loading" :count="3" type="card" />

      <StateEmpty
        v-else-if="teamStore.members.length === 0"
        title="Belum Ada Anggota Tim"
        description="Tambahkan anggota tim melalui tombol + Tambah Anggota."
        action-text="+ Tambah Anggota"
        @action="openCreateMember"
      />

      <StateEmpty
        v-else-if="displayedMembers.length === 0"
        title="Anggota Tidak Ditemukan"
        description="Tidak ada anggota yang sesuai dengan kata kunci pencarian."
        action-text="Reset Filter"
        @action="resetFilters"
      />

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="member in paginatedMembers"
          :key="member._recordKey || member.id"
          class="bg-surface dark:bg-[#181A20] rounded-card border border-[var(--color-border)] p-4 sm:p-6 shadow-card flex flex-col justify-between gap-4"
        >
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-mono text-ink-muted">ID #{{ member.id }}</span>
              <span v-if="member.email" class="text-[11px] font-sans text-ink-muted truncate">{{ member.email }}</span>
            </div>

            <div>
              <h2 class="text-base sm:text-lg font-sans font-semibold text-ink dark:text-canvas">
                {{ member.name }}
              </h2>
              <p class="text-xs text-ink-muted">{{ member.role }}</p>
            </div>

            <p v-if="member.bio" class="text-xs text-ink-muted line-clamp-2 leading-relaxed">
              {{ member.bio }}
            </p>

            <div v-if="member.skills?.length" class="flex flex-wrap gap-1.5">
              <BaseBadge v-for="skill in member.skills.slice(0, 4)" :key="skill" variant="neutral">
                {{ skill }}
              </BaseBadge>
              <span v-if="member.skills.length > 4" class="text-[10px] text-ink-muted self-center">
                +{{ member.skills.length - 4 }}
              </span>
            </div>
          </div>

          <div class="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-2">
            <router-link
              :to="`/team/${member.id}`"
              class="text-xs font-sans text-ink-muted hover:text-ink dark:hover:text-canvas hover:underline"
            >
              Lihat Profil &rarr;
            </router-link>

            <div class="flex items-center gap-2">
              <BaseButton variant="secondary" size="sm" @click="openEditMember(member)">
                Edit
              </BaseButton>
              <BaseButton variant="danger" size="sm" @click="requestDelete('member', member._apiId ?? member.id, member.name, member._recordKey || null)">
                Hapus
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== TAB 3: MESSAGES INBOX ==================== -->
    <section v-else class="space-y-4">
      <StateError
        v-if="messagesError"
        title="Gagal Memuat Pesan Masuk"
        :message="messagesError"
        @retry="fetchMessages"
      />

      <StateLoading v-else-if="messagesLoading" :count="3" type="card" />

      <StateEmpty
        v-else-if="messages.length === 0"
        title="Belum Ada Pesan Masuk"
        description="Pesan yang dikirim melalui halaman /contact akan tampil di sini."
        action-text="Muat Ulang"
        @action="fetchMessages"
      />

      <StateEmpty
        v-else-if="displayedMessages.length === 0"
        title="Pesan Tidak Ditemukan"
        description="Tidak ada pesan masuk yang sesuai dengan kata kunci pencarian."
        action-text="Reset Filter"
        @action="resetFilters"
      />

      <div v-else class="space-y-3">
        <div
          v-for="msg in paginatedMessages"
          :key="msg._recordKey || msg.id"
          class="bg-surface dark:bg-[#181A20] rounded-card border border-[var(--color-border)] p-4 sm:p-6 shadow-card space-y-3"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="space-y-0.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-sans font-semibold text-ink dark:text-canvas">{{ msg.name }}</span>
                <BaseBadge variant="neutral">{{ msg.subject || 'Pertanyaan Umum' }}</BaseBadge>
              </div>
              <div class="text-xs text-ink-muted font-sans">
                {{ msg.email }} &middot; {{ formatDate(msg.submittedAt) }}
              </div>
            </div>

            <BaseButton variant="danger" size="sm" @click="requestDelete('message', msg._apiId ?? msg.id, msg.name, msg._recordKey || null)">
              Hapus
            </BaseButton>
          </div>

          <p class="text-xs sm:text-sm text-ink dark:text-canvas leading-relaxed text-safe bg-surface-subtle dark:bg-[#20232A] p-3.5 rounded-xl border border-[var(--color-border)]">
            {{ msg.message }}
          </p>
        </div>
      </div>
    </section>

    <!-- Shared Pagination Controls -->
    <nav
      v-if="isCurrentTabReady && totalPages > 1"
      aria-label="Navigasi halaman data"
      class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[var(--color-border)]"
    >
      <div class="text-xs font-sans text-ink-muted">
        Halaman {{ safePage }} dari {{ totalPages }}
      </div>

      <div class="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          :disabled="safePage === 1"
          class="px-3.5 py-2 text-xs font-medium rounded-full border border-[var(--color-border)] active:scale-95 bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:text-ink dark:hover:text-canvas hover:border-ink/20 dark:hover:border-white/25 cursor-pointer"
          @click="goToPage(safePage - 1)"
        >
          &larr; Sebelumnya
        </button>

        <button
          v-for="page in totalPages"
          :key="page"
          type="button"
          :aria-current="safePage === page ? 'page' : undefined"
          class="w-9 h-9 text-xs font-medium rounded-full border transition-all duration-150 cursor-pointer flex items-center justify-center"
          :class="[
            safePage === page
              ? 'bg-ink text-canvas dark:bg-canvas dark:text-ink border-ink dark:border-canvas shadow-subtle'
              : 'bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas border-[var(--color-border)] hover:border-ink/20 dark:hover:border-white/25'
          ]"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>

        <button
          type="button"
          :disabled="safePage === totalPages"
          class="px-3.5 py-2 text-xs font-medium rounded-full border border-[var(--color-border)] active:scale-95 bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:text-ink dark:hover:text-canvas hover:border-ink/20 dark:hover:border-white/25 cursor-pointer"
          @click="goToPage(safePage + 1)"
        >
          Berikutnya &rarr;
        </button>
      </div>
    </nav>

    <!-- ==================== MODAL: CREATE / EDIT PROJECT ==================== -->
    <BaseModal
      :is-open="showProjectModal"
      :title="editingProjectId !== null ? `Edit Proyek #${editingProjectId}` : 'Tambah Proyek Baru'"
      max-width="max-w-2xl"
      @close="showProjectModal = false"
    >
      <form id="crud-project-form" class="space-y-4 font-sans" novalidate @submit.prevent="handleSaveProject">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="sm:col-span-2">
            <label for="crud-proj-title" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Judul Proyek *
            </label>
            <input
              id="crud-proj-title"
              v-model="projectForm.title"
              type="text"
              placeholder="Contoh: Dashboard Analitik Akademik"
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            />
            <p v-if="projectErrors.title" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ projectErrors.title }}</p>
          </div>

          <div>
            <label for="crud-proj-category" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Kategori *
            </label>
            <input
              id="crud-proj-category"
              v-model="projectForm.category"
              type="text"
              placeholder="Web Application / Mobile Application"
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            />
            <p v-if="projectErrors.category" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ projectErrors.category }}</p>
          </div>

          <div>
            <label for="crud-proj-status" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Status
            </label>
            <input
              id="crud-proj-status"
              v-model="projectForm.status"
              type="text"
              list="crud-proj-status-options"
              placeholder="Completed / In Progress / Planned"
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            />
            <datalist id="crud-proj-status-options">
              <option value="Completed" />
              <option value="In Progress" />
              <option value="Planned" />
              <option value="On Hold" />
            </datalist>
          </div>

          <div class="sm:col-span-2">
            <label for="crud-proj-lead" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Pengembang Utama
            </label>
            <select
              id="crud-proj-lead"
              v-model="projectForm.leadMemberId"
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            >
              <option v-for="m in teamStore.members" :key="m.id" :value="String(m.id)">
                {{ m.name }} (ID #{{ m.id }})
              </option>
            </select>
          </div>

          <div class="sm:col-span-2">
            <label for="crud-proj-summary" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Tujuan / Ringkasan Proyek *
            </label>
            <textarea
              id="crud-proj-summary"
              v-model="projectForm.summary"
              rows="2"
              placeholder="Ringkasan tujuan proyek..."
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            ></textarea>
            <p v-if="projectErrors.summary" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ projectErrors.summary }}</p>
          </div>

          <div class="sm:col-span-2">
            <label for="crud-proj-desc" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Latar Belakang Proyek *
            </label>
            <textarea
              id="crud-proj-desc"
              v-model="projectForm.description"
              rows="3"
              placeholder="Penjelasan latar belakang dan arsitektur proyek..."
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            ></textarea>
            <p v-if="projectErrors.description" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ projectErrors.description }}</p>
          </div>

          <div>
            <label for="crud-proj-tech" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Tech Stack (pisahkan koma)
            </label>
            <input
              id="crud-proj-tech"
              v-model="projectForm.techStackText"
              type="text"
              placeholder="Contoh: Vue 3, Pinia, Tailwind CSS"
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            />
          </div>

          <div>
            <label for="crud-proj-github" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              URL GitHub (opsional)
            </label>
            <input
              id="crud-proj-github"
              v-model="projectForm.githubUrl"
              type="url"
              placeholder="https://github.com/..."
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            />
          </div>

          <div class="sm:col-span-2">
            <label for="crud-proj-features" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Fitur Utama (1 fitur per baris)
            </label>
            <textarea
              id="crud-proj-features"
              v-model="projectForm.featuresText"
              rows="3"
              placeholder="Autentikasi pengguna&#10;Dashboard analitik real-time"
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            ></textarea>
          </div>

          <div class="sm:col-span-2">
            <label for="crud-proj-gallery" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              URL Gambar Galeri (1 URL per baris, opsional)
            </label>
            <textarea
              id="crud-proj-gallery"
              v-model="projectForm.galleryText"
              rows="2"
              placeholder="https://..."
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            ></textarea>
          </div>
        </div>
      </form>

      <template #footer>
        <BaseButton variant="secondary" size="sm" :disabled="projectStore.mutating" @click="showProjectModal = false">
          Batal
        </BaseButton>
        <BaseButton variant="primary" size="sm" :loading="projectStore.mutating" @click="handleSaveProject">
          {{ editingProjectId !== null ? 'Simpan Perubahan' : 'Simpan Proyek' }}
        </BaseButton>
      </template>
    </BaseModal>

    <!-- ==================== MODAL: CREATE / EDIT MEMBER ==================== -->
    <BaseModal
      :is-open="showMemberModal"
      :title="editingMemberId !== null ? `Edit Anggota #${editingMemberId}` : 'Tambah Anggota Baru'"
      max-width="max-w-xl"
      @close="showMemberModal = false"
    >
      <form id="crud-member-form" class="space-y-4 font-sans" novalidate @submit.prevent="handleSaveMember">
        <div>
          <label for="crud-mem-name" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
            Nama Lengkap *
          </label>
          <input
            id="crud-mem-name"
            v-model="memberForm.name"
            type="text"
            class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
          />
          <p v-if="memberErrors.name" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ memberErrors.name }}</p>
        </div>

        <div>
          <label for="crud-mem-role" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
            Peran / Role *
          </label>
          <input
            id="crud-mem-role"
            v-model="memberForm.role"
            type="text"
            class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
          />
          <p v-if="memberErrors.role" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ memberErrors.role }}</p>
        </div>

        <div>
          <label for="crud-mem-bio" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
            Bio Singkat
          </label>
          <textarea
            id="crud-mem-bio"
            v-model="memberForm.bio"
            rows="2"
            class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
          ></textarea>
        </div>

        <div>
          <label for="crud-mem-skills" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
            Keahlian (pisahkan koma)
          </label>
          <input
            id="crud-mem-skills"
            v-model="memberForm.skillsText"
            type="text"
            placeholder="Vue.js, Laravel, Tailwind CSS"
            class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
          />
        </div>

        <div>
          <label for="crud-mem-contrib" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
            Fokus Kontribusi
          </label>
          <input
            id="crud-mem-contrib"
            v-model="memberForm.contribution"
            type="text"
            class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="crud-mem-email" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              Email
            </label>
            <input
              id="crud-mem-email"
              v-model="memberForm.email"
              type="email"
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            />
          </div>
          <div>
            <label for="crud-mem-github" class="block text-xs font-medium text-ink dark:text-canvas mb-1 uppercase tracking-wide">
              GitHub URL
            </label>
            <input
              id="crud-mem-github"
              v-model="memberForm.github"
              type="url"
              class="w-full px-3.5 py-2 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas"
            />
          </div>
        </div>
      </form>

      <template #footer>
        <BaseButton variant="secondary" size="sm" :disabled="teamStore.mutating" @click="showMemberModal = false">
          Batal
        </BaseButton>
        <BaseButton variant="primary" size="sm" :loading="teamStore.mutating" @click="handleSaveMember">
          {{ editingMemberId !== null ? 'Simpan Perubahan' : 'Simpan Anggota' }}
        </BaseButton>
      </template>
    </BaseModal>

    <!-- ==================== MODAL: KONFIRMASI HAPUS (DELETE) ==================== -->
    <BaseModal
      :is-open="Boolean(deleteTarget)"
      title="Konfirmasi Penghapusan"
      @close="!isDeleting && (deleteTarget = null)"
    >
      <div class="space-y-3 font-sans text-sm text-ink-muted">
        <p>
          Apakah Anda yakin ingin menghapus
          <strong class="text-ink dark:text-canvas">{{ deleteTarget?.label }}</strong>?
        </p>
        <p class="text-xs">
          Data yang sudah dihapus bersifat permanen dan tidak dapat dikembalikan.
        </p>
      </div>

      <template #footer>
        <BaseButton variant="secondary" size="sm" :disabled="isDeleting" @click="deleteTarget = null">
          Batal
        </BaseButton>
        <BaseButton variant="danger" size="sm" :loading="isDeleting" @click="confirmDelete">
          Ya, Hapus Data
        </BaseButton>
      </template>
    </BaseModal>

    <ToastNotification :toast="feedback" @dismiss="feedback = null" />
  </div>
</template>
