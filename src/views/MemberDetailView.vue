<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useTeamStore } from '@/stores/team'
import { useProjectStore } from '@/stores/projects'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import ProjectCard from '@/components/project/ProjectCard.vue'
import StateLoading from '@/components/common/StateLoading.vue'
import StateError from '@/components/common/StateError.vue'
import StateEmpty from '@/components/common/StateEmpty.vue'

const route = useRoute()
const teamStore = useTeamStore()
const projectStore = useProjectStore()

const refetchData = (force = false) => {
  teamStore.fetchMembers({ force })
  projectStore.fetchProjects()
}

const onSimulateErrorChanged = () => {
  refetchData(true)
}

onMounted(() => {
  refetchData(false)
  if (typeof window !== 'undefined') {
    window.addEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

const avatarError = ref(false)
watch(() => route.params.id, () => {
  avatarError.value = false
  if (route.name === 'MemberDetail' && teamStore.members.length === 0) {
    refetchData(false)
  }
})

const member = computed(() => {
  const id = Number(route.params.id)
  return teamStore.getMemberById(id) || null
})

const initials = computed(() => {
  const name = member.value?.name?.trim()
  if (!name) return '?'
  const parts = name.split(/\s+/)
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : parts[0].slice(0, 2).toUpperCase()
})

const memberProjects = computed(() => {
  if (!member.value) return []
  return projectStore.projects.filter(p => Number(p.leadMemberId) === Number(member.value.id))
})
</script>

<template>
  <div class="max-w-[1280px] mx-auto px-6 py-10 space-y-12">

    <!-- Error State -->
    <StateError
      v-if="teamStore.error"
      title="Gagal Memuat Profil Anggota"
      :message="teamStore.error"
      @retry="refetchData(true)"
    />

    <!-- Loading State Skeleton -->
    <StateLoading
      v-else-if="teamStore.loading"
      type="detail"
    />

    <!-- Member Profile View -->
    <div v-else-if="member" class="space-y-12">

      <!-- Member Header Profile Box -->
      <div
        draggable="false"
        class="bg-surface-subtle dark:bg-[#181A20] rounded-card border border-border/40 p-6 sm:p-12 shadow-card select-none"
        @dragstart.prevent
      >
        <div class="flex flex-col md:flex-row items-start md:items-center gap-8">

          <!-- Large Avatar -->
          <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border border-border shadow-subtle flex-shrink-0 bg-surface-muted dark:bg-[#20232A]">
            <img
              v-if="member.avatar && !avatarError"
              :src="member.avatar"
              :alt="member.name"
              draggable="false"
              class="w-full h-full object-cover"
              @error="avatarError = true"
            />
            <div
              v-else
              class="w-full h-full flex items-center justify-center text-2xl font-sans font-medium text-ink-muted"
            >
              {{ initials }}
            </div>
          </div>

          <!-- Info -->
          <div class="space-y-3 flex-grow min-w-0">
            <div class="text-xs font-sans text-ink-secondary dark:text-ink-muted">
              {{ member.role }}
            </div>

            <h1 class="text-3xl sm:text-4xl font-sans font-medium tracking-tight text-ink dark:text-canvas text-safe">
              {{ member.name }}
            </h1>

            <p class="text-sm text-ink-muted max-w-2xl leading-relaxed font-sans">
              {{ member.bio }}
            </p>

            <!-- Skills -->
            <div class="flex flex-wrap gap-1.5 pt-1">
              <BaseBadge
                v-for="skill in member.skills"
                :key="skill"
                variant="neutral"
              >
                {{ skill }}
              </BaseBadge>
            </div>
          </div>

          <!-- Action / Contacts -->
          <div class="flex flex-col gap-2.5 w-full md:w-auto flex-shrink-0 font-sans text-xs">
            <a
              v-if="member.email"
              :href="`mailto:${member.email}`"
              draggable="false"
              class="px-5 py-2.5 rounded-full bg-ink text-canvas dark:bg-canvas dark:text-ink text-center font-medium hover:opacity-90 active:scale-[0.98] transition"
            >
              Kirim Email
            </a>
            <a
              v-if="member.github"
              :href="member.github"
              target="_blank"
              rel="noopener noreferrer"
              draggable="false"
              class="px-5 py-2 rounded-full border border-border text-ink dark:text-canvas text-center hover:border-ink/40 hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition"
            >
              GitHub Profil &rarr;
            </a>
            <a
              v-if="member.linkedin"
              :href="member.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              draggable="false"
              class="px-5 py-2 rounded-full border border-border text-ink dark:text-canvas text-center hover:border-ink/40 hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition"
            >
              LinkedIn &rarr;
            </a>
          </div>

        </div>

        <!-- Contribution Banner -->
        <div class="mt-8 pt-6 border-t border-border/30 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
          <div class="font-sans text-ink dark:text-canvas text-safe">
            <strong class="font-medium text-ink-muted font-sans uppercase text-[11px] block sm:inline mr-2">Fokus:</strong>
            {{ member.contribution }}
          </div>
          <div class="font-sans text-ink-muted whitespace-nowrap">
            {{ memberProjects.length }} Proyek
          </div>
        </div>
      </div>

      <!-- Dynamic Projects Section -->
      <div class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <h2 class="text-2xl sm:text-3xl font-sans font-medium tracking-tight text-ink dark:text-canvas text-safe min-w-0">
            Proyek oleh <span class="font-serif italic font-normal text-[1.1em]">{{ member.name }}</span>
          </h2>
          <router-link
            to="/team"
            class="shrink-0 whitespace-nowrap py-1 text-xs font-sans text-ink-muted hover:text-ink dark:hover:text-canvas hover:underline underline-offset-4 transition"
          >
            &larr; Lihat Semua Anggota
          </router-link>
        </div>

        <StateError
          v-if="projectStore.error"
          title="Gagal Memuat Proyek Anggota"
          :message="projectStore.error"
          @retry="projectStore.fetchProjects()"
        />

        <StateLoading
          v-else-if="projectStore.loading"
          :count="3"
          type="card"
        />

        <div v-else-if="memberProjects.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ProjectCard
            v-for="project in memberProjects"
            :key="project.id"
            :project="project"
          />
        </div>

        <StateEmpty
          v-else
          title="Belum Ada Proyek"
          description="Belum ada proyek yang ditampilkan untuk anggota ini."
          :show-action="false"
        />
      </div>
    </div>

    <!-- Member Not Found -->
    <div v-else class="py-20 text-center space-y-4">
      <div class="font-sans text-xs text-ink-muted">[ 404 &bull; Anggota Tidak Ditemukan ]</div>
      <h1 class="text-2xl font-sans font-medium text-ink dark:text-canvas">
        Data anggota tidak tersedia.
      </h1>
      <BaseButton to="/team" variant="primary" size="sm">
        Kembali ke Halaman Tim
      </BaseButton>
    </div>

  </div>
</template>
