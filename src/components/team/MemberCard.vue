<script setup>
import { computed, ref } from 'vue'
import BaseBadge from '@/components/common/BaseBadge.vue'

const props = defineProps({
  member: {
    type: Object,
    required: true
  }
})

const imgError = ref(false)

const skillsList = computed(() =>
  Array.isArray(props.member?.skills) ? props.member.skills : []
)

const initials = computed(() => {
  const name = props.member?.name?.trim()
  if (!name) return '?'
  const parts = name.split(/\s+/)
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : parts[0].slice(0, 2).toUpperCase()
})
</script>

<template>
  <div
    draggable="false"
    class="group bg-surface dark:bg-[#181A20] rounded-card border border-[var(--color-border)] p-5 sm:p-7 shadow-card hover:shadow-card-hover hover:border-ink/20 dark:hover:border-white/20 focus-within:border-ink/30 dark:focus-within:border-white/30 transition-all duration-200 flex flex-col h-full text-left select-none"
    @dragstart.prevent
  >
    
    <!-- Top: Avatar -->
    <div class="mb-4 sm:mb-5">
      <router-link
        :to="`/team/${member.id}`"
        draggable="false"
        class="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-[var(--color-border)] shadow-subtle bg-surface-muted dark:bg-[#20232A] flex items-center justify-center group/avatar cursor-pointer"
        title="Buka Profil Anggota"
      >
        <img
          v-if="member.avatar && !imgError"
          :src="member.avatar"
          :alt="member.name"
          loading="lazy"
          draggable="false"
          class="w-full h-full object-cover group-hover/avatar:scale-105 transition-transform"
          @error="imgError = true"
        />
        <span
          v-else
          class="text-sm font-mono font-semibold text-ink-secondary dark:text-ink-muted select-none"
        >
          {{ initials }}
        </span>
      </router-link>
    </div>

    <!-- Name & Role -->
    <h3 class="font-sans font-semibold text-base sm:text-lg leading-snug text-ink dark:text-canvas mb-1 text-safe">
      <router-link
        :to="`/team/${member.id}`"
        draggable="false"
        class="hover:underline"
      >
        {{ member.name }}
      </router-link>
    </h3>
    <p class="text-xs font-sans text-ink-secondary dark:text-ink-muted mb-3 text-safe">
      {{ member.role }}
    </p>

    <!-- Bio -->
    <p class="text-xs text-ink-muted line-clamp-2 leading-relaxed mb-5 flex-grow font-sans">
      {{ member.bio }}
    </p>

    <!-- Skills Badges -->
    <div v-if="skillsList.length" class="flex flex-wrap gap-1.5 mb-5">
      <BaseBadge
        v-for="skill in skillsList.slice(0, 3)"
        :key="skill"
        variant="neutral"
      >
        {{ skill }}
      </BaseBadge>
      <span v-if="skillsList.length > 3" class="text-[10px] font-sans text-ink-muted self-center pl-1">
        +{{ skillsList.length - 3 }}
      </span>
    </div>

    <!-- Action Link & Social Links -->
    <div class="pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-2">
      <router-link
        :to="`/team/${member.id}`"
        draggable="false"
        class="text-xs font-medium text-ink dark:text-canvas hover:underline inline-flex items-center gap-1.5 py-1.5 -my-1.5 font-sans"
      >
        <span>Lihat Profil</span>
        <svg class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5l7 7-7 7" />
        </svg>
      </router-link>

      <div v-if="member.github || member.linkedin" class="flex items-center gap-1 text-ink-muted text-xs font-sans shrink-0">
        <a
          v-if="member.github"
          :href="member.github"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`GitHub ${member.name}`"
          draggable="false"
          class="px-2 py-1.5 -my-1.5 rounded-full hover:text-ink dark:hover:text-canvas hover:bg-black/5 dark:hover:bg-white/5 transition"
        >
          GH
        </a>
        <span v-if="member.github && member.linkedin" aria-hidden="true">/</span>
        <a
          v-if="member.linkedin"
          :href="member.linkedin"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`LinkedIn ${member.name}`"
          draggable="false"
          class="px-2 py-1.5 -my-1.5 rounded-full hover:text-ink dark:hover:text-canvas hover:bg-black/5 dark:hover:bg-white/5 transition"
        >
          LI
        </a>
      </div>
    </div>

  </div>
</template>
