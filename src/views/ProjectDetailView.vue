<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue'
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
const imageError = ref(false)
const thumbErrors = reactive({})

const getMemberId = (name) => {
  if (!name) return null
  const normalized = String(name).trim().toLowerCase()
  const m = teamStore.members.find(t => (t.name || '').trim().toLowerCase() === normalized)
  return m ? m.id : null
}

const fetchDetail = () => {
  activeImageIndex.value = 0
  imageError.value = false
  Object.keys(thumbErrors).forEach(k => delete thumbErrors[k])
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

watch(activeImageIndex, () => {
  imageError.value = false
})

const project = computed(() => projectStore.currentProject)

const leadInitials = computed(() => {
  const name = (project.value?.leadMemberName || '').trim()
  if (!name) return '?'
  const parts = name.split(/\s+/)
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : parts[0].slice(0, 2).toUpperCase()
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

const galleryImages = computed(() => {
  if (!project.value) return []
  const rawGallery = Array.isArray(project.value.gallery) ? project.value.gallery : []
  const cleaned = rawGallery
    .map(url => (typeof url === 'string' ? url.trim() : ''))
    .filter(Boolean)

  const thumb = typeof project.value.thumbnail === 'string' ? project.value.thumbnail.trim() : ''
  if (thumb && !cleaned.includes(thumb)) {
    cleaned.unshift(thumb)
  }

  return cleaned
})

const activeImage = computed(() => {
  if (galleryImages.value.length === 0) return ''
  return galleryImages.value[activeImageIndex.value] || galleryImages.value[0] || ''
})

const errorTitle = computed(() => {
  const msg = (projectStore.detailError || '').toLowerCase()
  return msg.includes('tidak ditemukan') ? 'Proyek Tidak Ditemukan' : 'Gagal Memuat Detail Proyek'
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
      :title="errorTitle"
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
          class="inline-flex items-center gap-1.5 py-1 text-xs font-sans text-ink-muted hover:text-ink dark:hover:text-canvas hover:underline underline-offset-4 transition"
        >
          <span class="text-safe">&larr; {{ backTarget.label }}</span>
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

        <h1 class="text-3xl sm:text-5xl font-sans font-medium tracking-tightest text-ink dark:text-canvas max-w-4xl leading-tight text-safe">
          {{ project.title }}
        </h1>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4">
          <component
            :is="project.leadMemberId ? 'router-link' : 'div'"
            v-if="project.leadMemberId || project.leadMemberName"
            :to="project.leadMemberId ? `/team/${project.leadMemberId}` : undefined"
            draggable="false"
            class="flex items-center gap-3 group select-none"
            :title="project.leadMemberId ? 'Buka Profil Anggota' : undefined"
            @dragstart.prevent
          >
            <div class="w-9 h-9 rounded-full bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] flex items-center justify-center font-sans text-xs font-semibold text-ink dark:text-canvas group-hover:scale-105 transition-transform">
              {{ leadInitials }}
            </div>
            <div>
              <div class="text-[11px] font-sans text-ink-muted">Pengembang</div>
              <div
                class="text-sm font-sans font-medium text-ink dark:text-canvas"
                :class="project.leadMemberId && 'group-hover:underline'"
              >
                {{ project.leadMemberName }}
              </div>
            </div>
          </component>

          <!-- Action Buttons -->
          <div v-if="hasGithubUrl || hasLiveUrl" class="flex flex-wrap items-center gap-2.5 select-none" @dragstart.prevent>
            <a
              v-if="hasGithubUrl"
              :href="project.githubUrl.trim()"
              target="_blank"
              rel="noopener noreferrer"
              draggable="false"
              class="px-4 py-2 text-xs font-sans rounded-full border border-[var(--color-border)] text-ink dark:text-canvas hover:border-ink/40 dark:hover:border-white/30 hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition"
            >
              GitHub Repo
            </a>
            <a
              v-if="hasLiveUrl"
              :href="project.liveUrl.trim()"
              target="_blank"
              rel="noopener noreferrer"
              draggable="false"
              class="btn-multi-layer px-5 py-2 text-xs font-sans rounded-full"
            >
              {{ liveButtonLabel }} &rarr;
            </a>
          </div>
        </div>
      </div>

      <!-- Visual Preview -->
      <div class="space-y-4 select-none" draggable="false" @dragstart.prevent>
        <div
          class="w-full rounded-card overflow-hidden bg-surface-muted dark:bg-[#181A20] border border-[var(--color-border)] shadow-card flex items-center justify-center"
          :class="(!activeImage || imageError) && 'aspect-[16/9] md:aspect-[21/9]'"
        >
          <img
            v-if="activeImage && !imageError"
            :src="activeImage"
            :alt="project.title"
            draggable="false"
            class="w-full h-auto max-h-[75vh] object-contain transition-opacity duration-200"
            @error="imageError = true"
          />
          <div
            v-else
            class="w-full h-full flex flex-col items-center justify-center gap-2 px-6 text-center bg-surface-subtle dark:bg-[#181A20]"
          >
            <span v-if="project.category" class="text-[11px] font-mono uppercase tracking-widest text-ink-muted">
              {{ project.category }}
            </span>
            <span class="text-lg sm:text-2xl font-sans font-medium text-ink dark:text-canvas max-w-xl">
              {{ project.title }}
            </span>
            <span class="text-xs font-sans text-ink-muted">
              Pratinjau visual proyek belum tersedia
            </span>
          </div>
        </div>

        <!-- Thumbnails -->
        <div v-if="galleryImages.length > 1" class="flex gap-3 overflow-x-auto p-1 -m-1 scrollbar-none" role="group" aria-label="Pilih gambar pratinjau">
          <button
            v-for="(img, idx) in galleryImages"
            :key="idx"
            type="button"
            class="w-24 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 cursor-pointer transition-all bg-surface-muted dark:bg-[#181A20]"
            :class="activeImageIndex === idx ? 'border-ink dark:border-canvas' : 'border-transparent opacity-50 hover:opacity-100'"
            :aria-label="`Tampilkan gambar ${idx + 1} dari ${galleryImages.length}`"
            :aria-pressed="activeImageIndex === idx"
            @click="activeImageIndex = idx"
          >
            <img
              v-if="!thumbErrors[idx]"
              :src="img"
              :alt="`Thumbnail ${idx + 1} ${project.title}`"
              draggable="false"
              class="w-full h-full object-cover"
              @error="thumbErrors[idx] = true"
            />
            <span v-else class="w-full h-full flex items-center justify-center text-[10px] font-mono text-ink-muted">
              0{{ idx + 1 }}
            </span>
          </button>
        </div>
      </div>

      <!-- Content Grid (Asymmetric Editorial Layout) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4">

        <!-- Main Column (Col 8) -->
        <div class="lg:col-span-8 space-y-10">

          <!-- Tujuan Proyek -->
          <div v-if="project.summary" class="space-y-3">
            <h2 class="text-xl sm:text-2xl font-sans font-semibold text-ink dark:text-canvas tracking-tight">
              Tujuan Proyek
            </h2>
            <p class="text-sm sm:text-base text-ink-muted leading-relaxed font-sans pt-1 text-safe">
              {{ project.summary }}
            </p>
          </div>

          <!-- Latar Belakang -->
          <div v-if="project.description" class="space-y-3">
            <h2 class="text-xl sm:text-2xl font-sans font-semibold text-ink dark:text-canvas tracking-tight">
              Latar Belakang
            </h2>
            <p class="text-sm sm:text-base text-ink-muted leading-relaxed font-sans pt-1 text-safe">
              {{ project.description }}
            </p>
          </div>

          <!-- Fitur Utama -->
          <div v-if="project.features?.length" class="space-y-4">
            <h2 class="text-xl sm:text-2xl font-sans font-semibold text-ink dark:text-canvas tracking-tight">
              Fitur Utama
            </h2>
            <div class="space-y-2 pt-1">
              <div
                v-for="(feat, idx) in project.features"
                :key="idx"
                class="flex items-start gap-3 p-3.5 rounded-xl bg-surface-subtle dark:bg-[#181A20] border border-[var(--color-border)] text-xs sm:text-sm text-ink dark:text-canvas font-sans"
              >
                <span class="font-sans text-xs text-ink-muted mt-0.5">{{ String(idx + 1).padStart(2, '0') }}</span>
                <span class="min-w-0 text-safe">{{ feat }}</span>
              </div>
            </div>
          </div>

          <!-- Kontributor -->
          <div v-if="project.contributors?.length" class="space-y-4">
            <h2 class="text-xl sm:text-2xl font-sans font-semibold text-ink dark:text-canvas tracking-tight">
              Kontributor
            </h2>
            <div class="space-y-2 pt-1">
              <div
                v-for="(contributor, idx) in project.contributors"
                :key="idx"
                draggable="false"
                class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-3.5 rounded-xl bg-surface dark:bg-[#181A20] border border-[var(--color-border)] select-none"
                @dragstart.prevent
              >
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-2 h-2 rounded-full bg-ink dark:bg-canvas shrink-0"></span>
                  <component
                    :is="getMemberId(contributor.name) ? 'router-link' : 'span'"
                    :to="getMemberId(contributor.name) ? `/team/${getMemberId(contributor.name)}` : undefined"
                    :draggable="getMemberId(contributor.name) ? 'false' : undefined"
                    class="text-sm font-sans font-medium text-ink dark:text-canvas"
                    :class="getMemberId(contributor.name) && 'hover:underline cursor-pointer'"
                  >
                    {{ contributor.name }}
                  </component>
                </div>
                <span v-if="contributor.role" class="text-xs font-sans text-ink-muted pl-5 sm:pl-0">
                  {{ contributor.role }}
                </span>
              </div>
            </div>
          </div>

        </div>

        <!-- Sidebar (Col 4) -->
        <div class="lg:col-span-4 space-y-6">

          <!-- Tech Stack -->
          <div
            v-if="project.techStack?.length"
            draggable="false"
            class="bg-surface-subtle dark:bg-[#181A20] rounded-card border border-[var(--color-border)] p-6 space-y-3 shadow-card select-none"
            @dragstart.prevent
          >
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
