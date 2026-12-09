<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { apiService } from '@/services/api'
import BaseButton from '@/components/common/BaseButton.vue'
import ProjectCard from '@/components/project/ProjectCard.vue'

const router = useRouter()

const searchQuery = ref('')
const featuredProjects = ref([])
const featuredLoading = ref(true)
const featuredError = ref(null)

const defaultTeamMembers = [
  { id: 1, name: 'Satria', role: 'Full-Stack Developer' },
  { id: 2, name: 'Fahri', role: 'Backend & API Integration' },
  { id: 3, name: 'Dimas', role: 'UI & Component Design' },
  { id: 4, name: 'Hakam', role: 'Frontend Developer' },
  { id: 5, name: 'Alizha', role: 'Frontend & Testing' },
  { id: 6, name: 'Khansa', role: 'Frontend & Landing Page' },
]

const teamMembers = ref(defaultTeamMembers)

const fetchFeaturedProjects = async () => {
  featuredLoading.value = true
  featuredError.value = null
  try {
    const res = await apiService.getFeaturedProjects()
    featuredProjects.value = Array.isArray(res?.data) ? res.data.slice(0, 3) : []
  } catch (err) {
    featuredError.value = err?.message || 'Gagal memuat daftar highlight proyek dari server.'
  } finally {
    featuredLoading.value = false
  }
}

const fetchTeamPreview = async () => {
  try {
    const res = await apiService.getTeamMembers()
    if (Array.isArray(res?.data) && res.data.length > 0) {
      teamMembers.value = res.data
    }
  } catch {
    // Tetap gunakan daftar anggota default jika request preview gagal
  }
}

const onSimulateErrorChanged = () => {
  fetchFeaturedProjects()
}

onMounted(() => {
  fetchFeaturedProjects()
  fetchTeamPreview()
  if (typeof window !== 'undefined') {
    window.addEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

const handleQuickSearch = () => {
  const query = searchQuery.value.trim()
  if (query) {
    router.push({ path: '/projects', query: { search: query } })
  } else {
    router.push({ path: '/projects' })
  }
}

const getInitials = (name) => {
  const clean = (name || '').trim()
  if (!clean) return '?'
  const parts = clean.split(/\s+/)
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : clean.slice(0, 2).toUpperCase()
}
</script>

<template>
  <div class="space-y-12 sm:space-y-16 pb-20">

    <!-- 1. Hero Section -->
    <section class="relative pt-20 pb-10 sm:pt-28 sm:pb-14 overflow-hidden">

      <!-- Flipped Video Backdrop & Gradient Overlay -->
      <div class="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <video
          autoplay
          loop
          muted
          playsinline
          class="w-full h-full video-flipped-hero opacity-25 dark:opacity-15"
          poster="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80"
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-clouds-and-blue-sky-2408-large.mp4" type="video/mp4" />
        </video>
        <div class="absolute inset-0 gradient-overlay-white"></div>
      </div>

      <div class="max-w-[1280px] mx-auto px-6 text-center">

        <!-- Identitas Kelompok 2 -->
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-subtle/90 dark:bg-[#1A1C22]/90 border border-[var(--color-border)] text-xs font-mono text-ink-muted mb-6 backdrop-blur-sm">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>KELOMPOK 2 &bull; UI LANJUT</span>
        </div>

        <!-- Headline -->
        <h1 class="text-4xl sm:text-6xl lg:text-7xl font-sans font-medium tracking-tightest text-ink dark:text-canvas leading-[1.08] max-w-4xl mx-auto mb-6">
          Portofolio Karya <span class="font-serif italic font-normal text-[1.12em] tracking-normal text-ink dark:text-canvas">Web &amp; Antarmuka</span> dari Kelompok 2.
        </h1>

        <!-- Subtitle -->
        <p class="text-base sm:text-lg text-ink-muted max-w-2xl mx-auto mb-9 leading-relaxed font-sans font-normal">
          Kumpulan proyek aplikasi web, desain antarmuka, dan studi kasus dari enam mahasiswa anggota <span class="whitespace-nowrap font-medium text-ink dark:text-canvas">Kelompok 2.</span>
        </p>

        <!-- Quick Search Pill -->
        <form
          @submit.prevent="handleQuickSearch"
          class="max-w-xl mx-auto flex items-center p-1.5 rounded-full bg-surface dark:bg-[#1A1C22] border border-[var(--color-border)] shadow-input"
        >
          <div class="pl-4 text-ink-muted" aria-hidden="true">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            v-model="searchQuery"
            name="searchQuery"
            type="text"
            aria-label="Cari proyek atau teknologi"
            placeholder="Cari proyek, topik, atau teknologi (mis. Vue, Laravel)..."
            class="w-full px-3.5 py-2 text-xs sm:text-sm bg-transparent text-ink dark:text-canvas placeholder-ink-muted focus:outline-none"
          />
          <button
            type="submit"
            class="btn-multi-layer px-5 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer"
          >
            Telusuri Proyek
          </button>
        </form>

        <!-- Primary & Secondary CTA -->
        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <BaseButton to="/projects" size="md" variant="secondary">
            Jelajahi Semua Proyek
          </BaseButton>
          <BaseButton to="/team" size="md" variant="outline">
            Kenali 6 Anggota Tim
          </BaseButton>
        </div>

      </div>
    </section>

    <!-- 2. Highlight Proyek Unggulan -->
    <section class="max-w-[1280px] mx-auto px-6">

      <div class="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-8 pb-2">
        <div>
          <h2 class="text-2xl sm:text-3xl font-sans font-semibold tracking-tight text-ink dark:text-canvas">
            Sorotan Proyek
          </h2>
          <p class="text-xs sm:text-sm text-ink-muted mt-1 font-sans">
            Beberapa proyek pilihan yang dikerjakan oleh anggota Kelompok 2.
          </p>
        </div>

        <router-link
          to="/projects"
          class="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-ink dark:text-canvas hover:underline shrink-0"
        >
          <span>Lihat Semua Proyek &rarr;</span>
        </router-link>
      </div>

      <!-- Error State -->
      <div
        v-if="featuredError"
        class="rounded-card border border-[var(--color-border)] bg-surface dark:bg-[#181A20] p-8 text-center max-w-lg mx-auto my-6 shadow-card"
      >
        <div class="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4 font-mono text-xs font-bold border border-red-200 dark:border-red-900/40">
          ERR
        </div>
        <h3 class="text-base font-sans font-semibold text-ink dark:text-canvas mb-1.5">
          Gagal Memuat Highlight Proyek
        </h3>
        <p class="text-xs sm:text-sm text-ink-muted mb-6 leading-relaxed">
          {{ featuredError }}
        </p>
        <div class="flex justify-center">
          <BaseButton variant="primary" size="sm" @click="fetchFeaturedProjects">
            Coba Lagi
          </BaseButton>
        </div>
      </div>

      <!-- Loading State Skeleton -->
      <div v-else-if="featuredLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="i in 3"
          :key="i"
          class="bg-surface dark:bg-[#181A20] border border-[var(--color-border)] rounded-card overflow-hidden shadow-card animate-pulse"
        >
          <div class="w-full aspect-video animate-shimmer"></div>
          <div class="p-6 space-y-3.5">
            <div class="h-3.5 rounded-full w-1/3 animate-shimmer"></div>
            <div class="h-5 rounded-full w-4/5 animate-shimmer"></div>
            <div class="space-y-2 pt-1">
              <div class="h-3 rounded-full w-full animate-shimmer"></div>
              <div class="h-3 rounded-full w-2/3 animate-shimmer"></div>
            </div>
            <div class="flex gap-2 pt-3">
              <div class="h-5 w-14 rounded-full animate-shimmer"></div>
              <div class="h-5 w-16 rounded-full animate-shimmer"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="featuredProjects.length === 0"
        class="rounded-card border border-[var(--color-border)] bg-surface-subtle dark:bg-[#181A20] p-8 text-center text-sm text-ink-muted"
      >
        Belum ada proyek pilihan yang tersedia saat ini.
      </div>

      <!-- Grid 3 Highlight Card -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ProjectCard
          v-for="project in featuredProjects"
          :key="project.id"
          :project="project"
        />
      </div>

    </section>

    <!-- 3. Seksi Anggota Kelompok 2 -->
    <section class="max-w-[1280px] mx-auto px-6">
      <div class="rounded-card border border-[var(--color-border)] bg-surface-subtle dark:bg-[#181A20] p-6 sm:p-12 shadow-card">
        <div class="max-w-2xl mx-auto text-center space-y-3 mb-8">
          <div class="text-xs font-mono uppercase tracking-wider text-ink-muted">
            Anggota Kelompok 2
          </div>
          <h2 class="text-2xl sm:text-3xl font-sans font-medium text-ink dark:text-canvas tracking-tight">
            Enam Anggota di Balik <span class="font-serif italic font-normal text-[1.1em]">Portofolio Ini</span>
          </h2>
          <p class="text-xs sm:text-sm text-ink-muted leading-relaxed font-sans">
            Satria, Fahri, Dimas, Hakam, Alizha, dan Khansa &mdash; klik kartu anggota untuk melihat profil dan kontribusi masing-masing.
          </p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <router-link
            v-for="member in teamMembers"
            :key="member.id"
            :to="`/team/${member.id}`"
            class="group p-4 rounded-2xl border border-[var(--color-border)] bg-surface dark:bg-[#1E2027] hover:border-ink/25 dark:hover:border-white/25 hover:shadow-card transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <div class="w-9 h-9 rounded-full overflow-hidden border border-[var(--color-border)] bg-surface-muted dark:bg-[#252830] flex items-center justify-center shrink-0">
                  <img
                    v-if="member.avatar"
                    :src="member.avatar"
                    :alt="member.name"
                    loading="lazy"
                    class="w-full h-full object-cover"
                  />
                  <span v-else class="text-[11px] font-mono font-semibold text-ink-secondary dark:text-ink-muted">
                    {{ getInitials(member.name) }}
                  </span>
                </div>
                <span class="text-[11px] font-mono text-ink-muted">
                  0{{ member.id }}
                </span>
              </div>

              <div class="text-sm font-sans font-semibold text-ink dark:text-canvas line-clamp-1 group-hover:underline">
                {{ member.name }}
              </div>
              <div v-if="member.role" class="mt-1 text-[11px] font-sans text-ink-muted line-clamp-2 leading-snug">
                {{ member.role }}
              </div>
            </div>
          </router-link>
        </div>

        <div class="pt-8 flex flex-wrap items-center justify-center gap-3">
          <BaseButton to="/team" size="md" variant="primary">
            Lihat Semua Profil Tim
          </BaseButton>
          <BaseButton to="/contact" size="md" variant="secondary">
            Hubungi Kami
          </BaseButton>
        </div>
      </div>
    </section>

  </div>
</template>
