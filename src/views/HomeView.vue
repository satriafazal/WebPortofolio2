<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '@/stores/projects'
import BaseButton from '@/components/common/BaseButton.vue'
import ProjectCard from '@/components/project/ProjectCard.vue'
import StateLoading from '@/components/common/StateLoading.vue'
import StateError from '@/components/common/StateError.vue'
import StateEmpty from '@/components/common/StateEmpty.vue'

const router = useRouter()
const projectStore = useProjectStore()

const searchQuery = ref('')
const highlightedProjects = ref([])

const pickRandomProjects = (list, count = 3) => {
  if (!Array.isArray(list) || list.length === 0) return []
  const pool = [...list]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

const fetchHomeData = async () => {
  await projectStore.fetchProjects()
  highlightedProjects.value = pickRandomProjects(projectStore.projects, 3)
}

const onSimulateErrorChanged = () => {
  fetchHomeData()
}

onMounted(() => {
  fetchHomeData()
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
  projectStore.setSearchQuery(query)
  if (query) {
    router.push({ path: '/projects', query: { search: query } })
  } else {
    router.push({ path: '/projects' })
  }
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
          class="max-w-xl mx-auto flex items-center p-1.5 rounded-full bg-surface dark:bg-[#1A1C22] border border-[var(--color-border)] shadow-input transition-colors focus-within:border-ink/40 dark:focus-within:border-white/40"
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
            placeholder="Cari proyek atau teknologi..."
            class="w-full min-w-0 px-3 sm:px-3.5 py-2 text-sm bg-transparent text-ink dark:text-canvas placeholder-ink-muted focus-visible:!outline-none"
          />
          <button
            type="submit"
            class="btn-multi-layer shrink-0 px-4 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer"
          >
            <span class="sm:hidden">Cari</span>
            <span class="hidden sm:inline">Telusuri Proyek</span>
          </button>
        </form>

        <!-- Primary & Secondary CTA -->
        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <BaseButton to="/projects" size="md" variant="secondary">
            Jelajahi Semua Proyek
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
      <StateError
        v-if="projectStore.error"
        title="Gagal Memuat Sorotan Proyek"
        :message="projectStore.error"
        @retry="fetchHomeData"
      />

      <!-- Loading State Skeleton -->
      <StateLoading
        v-else-if="projectStore.loading"
        :count="3"
        type="card"
      />

      <!-- Empty State -->
      <StateEmpty
        v-else-if="highlightedProjects.length === 0"
        title="Belum Ada Proyek Tersedia"
        description="Belum ada proyek yang tersedia dari server API saat ini."
        :show-action="false"
      />

      <!-- Grid 3 Highlight Card -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ProjectCard
          v-for="project in highlightedProjects"
          :key="project.id"
          :project="project"
        />
      </div>

    </section>

    <!-- 3. Seksi CTA Tim Kelompok 2 -->
    <section class="max-w-[1280px] mx-auto px-6">
      <div
        draggable="false"
        class="rounded-card border border-[var(--color-border)] bg-surface-subtle dark:bg-[#181A20] p-8 sm:p-12 shadow-card text-center select-none"
        @dragstart.prevent
      >
        <div class="max-w-2xl mx-auto space-y-3">
          <div class="text-xs font-mono uppercase tracking-wider text-ink-muted">
            Anggota Kelompok 2
          </div>
          <h2 class="text-2xl sm:text-3xl font-sans font-medium text-ink dark:text-canvas tracking-tight">
            Enam Anggota di Balik <span class="font-serif italic font-normal text-[1.1em]">Portofolio Ini</span>
          </h2>
          <p class="text-xs sm:text-sm text-ink-muted leading-relaxed font-sans">
            Kenali latar belakang, keahlian, serta kontribusi proyek masing-masing di halaman Tim Kami.
          </p>
        </div>

        <div class="pt-7 flex flex-wrap items-center justify-center gap-3">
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
