<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import BaseBadge from '@/components/common/BaseBadge.vue'

const props = defineProps({
  project: {
    type: Object,
    required: true
  }
})

const route = useRoute()
const imgError = ref(false)

const techStackList = computed(() =>
  Array.isArray(props.project?.techStack) ? props.project.techStack : []
)

const detailTarget = computed(() => {
  const query = {}
  if (route?.name === 'MemberDetail' || route?.path?.startsWith('/team/')) {
    query.from = 'team'
    query.member = route.params?.id || props.project.leadMemberId
  } else if (route?.query?.member) {
    query.from = 'team'
    query.member = route.query.member
  } else if (route?.path === '/') {
    query.from = 'home'
  } else {
    query.from = 'projects'
  }
  return { path: `/projects/${props.project.id}`, query }
})
</script>

<template>
  <div
    draggable="false"
    class="group bg-surface dark:bg-[#181A20] rounded-card border border-[var(--color-border)] overflow-hidden shadow-card hover:shadow-card-hover hover:border-ink/20 dark:hover:border-white/20 active:scale-[0.99] focus-within:border-ink/30 dark:focus-within:border-white/30 transition-all duration-200 flex flex-col h-full select-none"
    @dragstart.prevent
  >
    
    <!-- Thumbnail 16:9 Clean Frame (Clickable) -->
    <router-link
      :to="detailTarget"
      draggable="false"
      class="relative w-full aspect-video overflow-hidden bg-surface-muted dark:bg-[#20232A] block cursor-pointer"
      :title="`Buka detail ${project.title}`"
    >
      <img
        v-if="project.thumbnail && !imgError"
        :src="project.thumbnail"
        :alt="project.title"
        loading="lazy"
        draggable="false"
        class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        @error="imgError = true"
      />
      <div
        v-else
        class="w-full h-full flex items-center justify-center text-xs font-mono text-ink-muted uppercase tracking-wider px-4 text-center"
      >
        {{ project.title }}
      </div>

      <!-- Category Badge Top Right -->
      <div v-if="project.category" class="absolute top-3 left-3 right-3 sm:top-3.5 sm:right-3.5 flex justify-end">
        <BaseBadge
          variant="outline"
          class="backdrop-blur-md !bg-canvas/90 dark:!bg-[#141414]/85 !text-ink dark:!text-canvas font-sans text-[10px] max-w-full"
          :title="project.category"
        >
          <span class="truncate">
          {{ project.category }}</span>
        </BaseBadge>
      </div>
    </router-link>

    <!-- Content Card -->
    <div class="p-5 sm:p-6 flex flex-col flex-grow">
      
      <!-- Metadata / Creator -->
      <div v-if="project.leadMemberName" class="text-xs text-ink-muted font-sans mb-1.5">
        {{ project.leadMemberName }}
      </div>

      <!-- Title -->
      <h3
        class="font-sans font-semibold text-base leading-snug text-ink dark:text-canvas group-hover:text-ink-secondary dark:group-hover:text-white transition-colors line-clamp-2 text-safe mb-2"
        :title="project.title"
      >
        <router-link :to="detailTarget" draggable="false">
          {{ project.title }}
        </router-link>
      </h3>

      <!-- Summary 2 baris -->
      <p class="text-xs sm:text-sm text-ink-muted line-clamp-2 mb-5 leading-relaxed flex-grow font-sans">
        {{ project.summary }}
      </p>

      <!-- Tech Stack Badges -->
      <div v-if="techStackList.length" class="flex flex-wrap gap-1.5 pt-3">
        <BaseBadge
          v-for="tech in techStackList.slice(0, 3)"
          :key="tech"
          variant="neutral"
        >
          {{ tech }}
        </BaseBadge>
        <span
          v-if="techStackList.length > 3"
          class="text-[10px] font-sans text-ink-muted self-center pl-1"
        >
          +{{ techStackList.length - 3 }}
        </span>
      </div>

      <!-- Action Link -->
      <div class="mt-4 pt-3 flex items-center justify-between text-xs font-medium border-t border-[var(--color-border)]">
        <router-link
          :to="detailTarget"
          draggable="false"
          class="inline-flex items-center gap-1.5 py-1 -my-1 text-ink dark:text-canvas hover:underline"
        >
          <span>Lihat Detail</span>
          <svg class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </router-link>
      </div>

    </div>

  </div>
</template>
