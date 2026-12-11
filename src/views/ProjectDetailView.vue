<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProjectStore } from '@/stores/projects'
import { useTeamStore } from '@/stores/team'
import BaseBadge from '@/components/common/BaseBadge.vue'
import StateLoading from '@/components/common/StateLoading.vue'
import StateError from '@/components/common/StateError.vue'

const route = useRoute()
const projectStore = useProjectStore()
const teamStore = useTeamStore()

const activeImageIndex = ref(0)

const getMemberId = (name) => {
  if (!name) return null
  const m = teamStore.members.find(t => (t.name || '').toLowerCase() === name.toLowerCase())
  return m ? m.id : null
}

const fetchDetail = () => {
  activeImageIndex.value = 0
  projectStore.fetchProjectById(route.params.id)
}

const onSimulateErrorChanged = () => {
  teamStore.fetchMembers({ force: true })
  fetchDetail()
}

onMounted(() => {
  teamStore.fetchMembers()
  fetchDetail()
  if (typeof window !== 'undefined') {
    window.addEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

watch(() => route.params.id, () => {
  fetchDetail()
})

const project = computed(() => projectStore.currentProject)

const leadInitials = computed(() => {
  const name = (project.value?.leadMemberName || '').trim()
  if (!name) return '?'
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()
})

const isValidExternalUrl = (url) => {
  if (typeof url !== 'string') return false
  const trimmed = url.trim()
  return /^https?:\/\/.+/i.test(trimmed)
}

const hasGithubUrl = computed(() => isValidExternalUrl(project.value?.githubUrl))

const hasLiveUrl = computed(() => {
  const liveUrl = project.value?.liveUrl
  if (!isValidExternalUrl(liveUrl)) return false

  const hasCustomLabel = Boolean(
    (project.value?.liveLabel || project.value?.demoLabel || project.value?.ctaLabel || '').trim()
  )
  if (!hasCustomLabel && hasGithubUrl.value && liveUrl.trim() === project.value.githubUrl.trim()) {
    return false
  }
  return true
})

const liveButtonLabel = computed(() => {
  const customLabel = project.value?.liveLabel || project.value?.demoLabel || project.value?.ctaLabel
  if (typeof customLabel === 'string' && customLabel.trim()) {
    return customLabel.trim()
  }

  const url = (project.value?.liveUrl || '').toLowerCase()
  if (url.includes('figma.com')) return 'Lihat Desain'
  if (url.includes('github.com')) return 'Lihat Repositori'
  if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('loom.com')) return 'Lihat Demo'
  return 'Kunjungi Proyek'
})

const activeImage = computed(() => {
  if (!project.value) return ''
  if (project.value.gallery && project.value.gallery.length > 0) {
    return project.value.gallery[activeImageIndex.value] || project.value.thumbnail
  }
  return project.value.thumbnail
})

const backTarget = computed(() => {
  const from = route.query.from
  const memberId = route.query.member || project.value?.leadMemberId

  if (from === 'team' || from === 'member' || route.query.member) {
    const m = memberId ? teamStore.getMemberById(memberId) : null
    return {
      path: m ? `/team/${m.id}` : '/team',
      label: m ? `Kembali ke Profil ${m.name}` : 'Kembali ke Tim'
    }
  }

  if (from === 'home') {
    return {
      path: '/',
      label: 'Kembali ke Beranda'
    }
  }

  return {
    path: '/projects',
    label: 'Kembali ke Showcase Proyek'
  }
})
</script>

<template>
  <div class="max-w-[1280px] mx-auto px-6 py-12 space-y-8">

    <!-- Error State -->
    <StateError
      v-if="projectStore.detailError"
      title="Gagal Memuat Detail Proyek"
      :message="projectStore.detailError"
      @retry="fetchDetail"
    />

    <!-- Loading Skeleton -->
    <StateLoading
      v-else-if="projectStore.detailLoading || !project"
      type="detail"
    />

    <!-- Detail View -->
    <div v-else class="space-y-8">

      <!-- Top Back Link -->
      <div>
        <router-link
          :to="backTarget.path"
          class="inline-flex items-center gap-1.5 text-xs font-sans text-ink-muted hover:text-ink dark:hover:text-canvas transition focus:outline-none"
        >
          <span>&larr; {{ backTarget.label }}</span>
        </router-link>
      </div>

      <!-- Header Section -->
      <div class="space-y-4 pb-4">
        <div class="flex flex-wrap items-center gap-3">
          <BaseBadge v-if="project.category" variant="neutral">
            {{ project.category }}
          </BaseBadge>
          <span v-if="project.status" class="text-xs font-sans text-success font-medium">
            {{ project.status }}
          </span>
        </div>

        <h1 class="text-3xl sm:text-5xl font-sans font-medium tracking-tightest text-ink dark:text-canvas max-w-4xl leading-tight">
          {{ project.title }}
        </h1>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4">
          <router-link
            v-if="project.leadMemberId"
            :to="`/team/${project.leadMemberId}`"
            class="flex items-center gap-3 group focus:outline-none"
            title="Buka Profil Anggota"
          >
            <div class="w-9 h-9 rounded-full bg-surface-subtle dark:bg-[#20232A] border border-border flex items-center justify-center font-sans text-xs font-semibold text-ink dark:text-canvas group-hover:scale-105 transition-transform">
              {{ leadInitials }}
            </div>
            <div>
              <div class="text-[11px] font-sans text-ink-muted">Pengembang</div>
              <div class="text-sm font-sans font-medium text-ink dark:text-canvas group-hover:underline">{{ project.leadMemberName }}</div>
            </div>
          </router-link>

          <!-- Action Buttons -->
          <div v-if="hasGithubUrl || hasLiveUrl" class="flex items-center gap-2.5">
            <a
              v-if="hasGithubUrl"
              :href="project.githubUrl.trim()"
              target="_blank"
              rel="noopener noreferrer"
              class="px-4 py-2 text-xs font-sans rounded-full border border-border text-ink dark:text-canvas hover:border-ink/40 transition"
            >
              Repositori &rarr;
            </a>
            <a
              v-if="hasLiveUrl"
              :href="project.liveUrl.trim()"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-multi-layer px-5 py-2 text-xs font-sans rounded-full"
            >
              {{ liveButtonLabel }} &rarr;
            </a>
          </div>
        </div>
      </div>

      <!-- Visual Preview -->
      <div v-if="activeImage" class="space-y-4">
        <div class="w-full aspect-[16/9] md:aspect-[21/9] rounded-card overflow-hidden bg-surface-muted dark:bg-[#181A20] border border-border shadow-card">
          <img
            :src="activeImage"
            :alt="project.title"
            class="w-full h-full object-cover transition-opacity duration-200"
          />
        </div>

        <div v-if="project.gallery && project.gallery.length > 1" class="flex gap-3 overflow-x-auto pb-1">
          <button
            v-for="(img, idx) in project.gallery"
            :key="idx"
            type="button"
            class="w-24 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 cursor-pointer transition-all"
            :class="activeImageIndex === idx ? 'border-ink dark:border-canvas scale-102' : 'border-transparent opacity-50 hover:opacity-100'"
            @click="activeImageIndex = idx"
          >
            <img :src="img" alt="Thumbnail" class="w-full h-full object-cover" />
          </button>
        </div>
      </div>

      <!-- Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4">
        <div class="lg:col-span-8 space-y-10">

          <div v-if="project.description" class="space-y-3">
            <h2 class="text-xl sm:text-2xl font-sans font-semibold text-ink dark:text-canvas tracking-tight">
              Tentang Proyek
            </h2>
            <p class="text-sm sm:text-base text-ink-muted leading-relaxed font-sans pt-1">
              {{ project.description }}
            </p>
          </div>

          <div v-if="project.features?.length" class="space-y-4">
            <h2 class="text-xl sm:text-2xl font-sans font-semibold text-ink dark:text-canvas tracking-tight">
              Fitur Utama
            </h2>
            <div class="space-y-2 pt-1">
              <div
                v-for="(feat, idx) in project.features"
                :key="idx"
                class="flex items-start gap-3 p-3.5 rounded-xl bg-surface-subtle dark:bg-[#181A20] border border-border text-xs sm:text-sm text-ink dark:text-canvas font-sans"
              >
                <span class="font-sans text-xs text-ink-muted mt-0.5">0{{ idx + 1 }}</span>
                <span>{{ feat }}</span>
              </div>
            </div>
          </div>

          <div v-if="project.contributors?.length" class="space-y-4">
            <h2 class="text-xl sm:text-2xl font-sans font-semibold text-ink dark:text-canvas tracking-tight">
              Kontributor
            </h2>
            <div class="space-y-2 pt-1">
              <div
                v-for="(contributor, idx) in project.contributors"
                :key="idx"
                class="flex items-center justify-between p-3.5 rounded-xl bg-surface dark:bg-[#181A20] border border-border/40"
              >
                <div class="flex items-center gap-3">
                  <span class="w-2 h-2 rounded-full bg-ink dark:bg-canvas"></span>
                  <component
                    :is="getMemberId(contributor.name) ? 'router-link' : 'span'"
                    :to="getMemberId(contributor.name) ? `/team/${getMemberId(contributor.name)}` : undefined"
                    class="text-sm font-sans font-medium text-ink dark:text-canvas"
                    :class="getMemberId(contributor.name) && 'hover:underline focus:outline-none cursor-pointer'"
                  >
                    {{ contributor.name }}
                  </component>
                </div>
                <span class="text-xs font-sans text-ink-muted">
                  {{ contributor.role }}
                </span>
              </div>
            </div>
          </div>

        </div>

        <div class="lg:col-span-4 space-y-6">
          <div class="bg-surface-subtle dark:bg-[#181A20] rounded-card border border-border p-6 space-y-3 shadow-card">
            <div class="text-xs font-sans text-ink-muted uppercase tracking-wider">
              Tech Stack
            </div>
            <div class="flex flex-wrap gap-1.5 pt-1">
              <BaseBadge
                v-for="tech in project.techStack"
                :key="tech"
                variant="neutral"
              >
                {{ tech }}
              </BaseBadge>
            </div>
          </div>
        </div>
      </div>

    </div>

  </div>
</template>
