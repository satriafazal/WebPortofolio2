<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProjectStore } from '@/stores/projects'
import { useTeamStore } from '@/stores/team'
import SearchBar from '@/components/common/SearchBar.vue'
import ProjectCard from '@/components/project/ProjectCard.vue'
import StateLoading from '@/components/common/StateLoading.vue'
import StateError from '@/components/common/StateError.vue'
import StateEmpty from '@/components/common/StateEmpty.vue'

const ITEMS_PER_PAGE = 6

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()
const teamStore = useTeamStore()

const currentPage = ref(Math.max(1, Number(route.query.page) || 1))

const totalPages = computed(() =>
  Math.max(1, Math.ceil(projectStore.filteredProjects.length / ITEMS_PER_PAGE))
)

const safePage = computed(() =>
  Math.min(Math.max(1, currentPage.value), totalPages.value)
)

const paginatedProjects = computed(() => {
  const start = (safePage.value - 1) * ITEMS_PER_PAGE
  return projectStore.filteredProjects.slice(start, start + ITEMS_PER_PAGE)
})

const goToPage = (page) => {
  const target = Math.min(Math.max(1, page), totalPages.value)
  if (target === safePage.value) return

  currentPage.value = target
  const nextQuery = { ...route.query }
  if (target > 1) {
    nextQuery.page = String(target)
  } else {
    delete nextQuery.page
  }
  router.replace({ query: nextQuery })

  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const syncFromQuery = () => {
  if (route.query.member) {
    projectStore.setSelectedMemberId(Number(route.query.member))
  } else {
    projectStore.setSelectedMemberId(null)
  }

  if (typeof route.query.search === 'string') {
    projectStore.setSearchQuery(route.query.search)
  }
}

const onSimulateErrorChanged = () => {
  projectStore.fetchProjects()
  teamStore.fetchMembers({ force: true })
}

onMounted(() => {
  syncFromQuery()
  teamStore.fetchMembers()
  projectStore.fetchProjects()
  if (typeof window !== 'undefined') {
    window.addEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

watch(() => route.query.member, () => {
  syncFromQuery()
})

watch(() => route.query.search, (newSearch) => {
  if (typeof newSearch === 'string') {
    projectStore.setSearchQuery(newSearch)
  }
})

watch(() => route.query.page, (newPage) => {
  currentPage.value = Math.max(1, Number(newPage) || 1)
})

watch(
  [
    () => projectStore.searchQuery,
    () => projectStore.selectedCategory,
    () => projectStore.selectedMemberId
  ],
  () => {
    currentPage.value = 1
    if (route.query.page) {
      const nextQuery = { ...route.query }
      delete nextQuery.page
      router.replace({ query: nextQuery })
    }
  }
)

const getSelectedMemberName = () => {
  if (!projectStore.selectedMemberId) return null
  const m = teamStore.getMemberById(projectStore.selectedMemberId)
  return m ? m.name : `Anggota #${projectStore.selectedMemberId}`
}

const clearMemberFilter = () => {
  projectStore.setSelectedMemberId(null)
  if (route.query.member) {
    const nextQuery = { ...route.query }
    delete nextQuery.member
    router.replace({ query: nextQuery })
  }
}

const resetAllFilters = () => {
  projectStore.resetFilters()
  if (route.query.search || route.query.member || route.query.page) {
    router.replace({ path: '/projects' })
  }
}
</script>

<template>
  <div class="max-w-[1280px] mx-auto px-6 py-16 space-y-10">

    <!-- Editorial Header Section -->
    <div class="max-w-3xl space-y-2 pb-2">
      <h1 class="text-3xl sm:text-5xl font-sans font-medium tracking-tightest text-ink dark:text-canvas">
        Showcase <span class="font-serif italic font-normal text-[1.1em]">Proyek</span>
      </h1>
      <p class="text-sm text-ink-muted leading-relaxed font-sans max-w-xl">
        Kumpulan proyek web, aplikasi seluler, dan sistem digital dari tim kami.
      </p>
    </div>

    <!-- Active Member Filter Tag -->
    <div
      v-if="projectStore.selectedMemberId"
      class="bg-surface-subtle dark:bg-[#181A20] border border-border rounded-full py-2 px-5 flex items-center justify-between text-xs font-sans"
    >
      <div class="flex items-center gap-2">
        <span class="text-ink-muted">Filter Kontributor:</span>
        <span class="font-semibold text-ink dark:text-canvas underline">{{ getSelectedMemberName() }}</span>
        <span class="text-ink-muted">({{ projectStore.filteredProjects.length }} Proyek)</span>
      </div>
      <button
        type="button"
        class="text-ink dark:text-canvas hover:underline font-medium cursor-pointer"
        @click="clearMemberFilter"
      >
        Tampilkan Semua &times;
      </button>
    </div>

    <!-- Search & Filter Controls -->
    <div class="space-y-4">
      <div class="max-w-md">
        <SearchBar
          :model-value="projectStore.searchQuery"
          placeholder="Cari judul proyek atau kata kunci..."
          @update:model-value="projectStore.setSearchQuery"
          @clear="projectStore.setSearchQuery('')"
        />
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            v-for="cat in projectStore.categories"
            :key="cat"
            type="button"
            class="px-4 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all duration-150 cursor-pointer border select-none"
            :class="[
              projectStore.selectedCategory.toLowerCase() === cat.toLowerCase()
                ? 'bg-ink text-canvas dark:bg-canvas dark:text-ink border-ink dark:border-canvas shadow-subtle'
                : 'bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas border-border hover:border-ink/20'
            ]"
            @click="projectStore.setSelectedCategory(cat)"
          >
            {{ cat }}
          </button>
        </div>

        <div class="text-xs font-sans text-ink-muted whitespace-nowrap self-end sm:self-auto">
          {{ projectStore.filteredProjects.length }} / {{ projectStore.totalProjectsCount }} Proyek
        </div>
      </div>
    </div>

    <!-- Error State -->
    <StateError
      v-if="projectStore.error"
      title="Gagal Memuat Daftar Proyek"
      :message="projectStore.error"
      @retry="projectStore.fetchProjects"
    />

    <!-- Loading State Skeleton -->
    <StateLoading
      v-else-if="projectStore.loading"
      :count="6"
      type="card"
    />

    <!-- Empty State -->
    <StateEmpty
      v-else-if="projectStore.isEmpty"
      title="Tidak Ada Proyek yang Cocok"
      description="Tidak ditemukan proyek yang sesuai dengan kata kunci pencarian atau kategori yang dipilih."
      action-text="Reset Filter"
      @action="resetAllFilters"
    />

    <!-- Projects Grid + Pagination -->
    <div v-else class="space-y-10">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ProjectCard
          v-for="project in paginatedProjects"
          :key="project.id"
          :project="project"
        />
      </div>

      <!-- Pagination Controls -->
      <nav
        v-if="totalPages > 1"
        aria-label="Navigasi halaman proyek"
        class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border/50"
      >
        <div class="text-xs font-sans text-ink-muted">
          Halaman {{ safePage }} dari {{ totalPages }}
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            :disabled="safePage === 1"
            class="px-3.5 py-1.5 text-xs font-medium rounded-full border border-border bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:text-ink dark:hover:text-canvas hover:border-ink/20 cursor-pointer"
            @click="goToPage(safePage - 1)"
          >
            &larr; Sebelumnya
          </button>

          <button
            v-for="page in totalPages"
            :key="page"
            type="button"
            :aria-current="safePage === page ? 'page' : undefined"
            class="w-8 h-8 text-xs font-medium rounded-full border transition-all duration-150 cursor-pointer flex items-center justify-center"
            :class="[
              safePage === page
                ? 'bg-ink text-canvas dark:bg-canvas dark:text-ink border-ink dark:border-canvas shadow-subtle'
                : 'bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas border-border hover:border-ink/20'
            ]"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>

          <button
            type="button"
            :disabled="safePage === totalPages"
            class="px-3.5 py-1.5 text-xs font-medium rounded-full border border-border bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:text-ink dark:hover:text-canvas hover:border-ink/20 cursor-pointer"
            @click="goToPage(safePage + 1)"
          >
            Berikutnya &rarr;
          </button>
        </div>
      </nav>
    </div>

  </div>
</template>
