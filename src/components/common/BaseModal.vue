<script setup>
import { watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true
  },
  title: {
    type: String,
    default: ''
  },
  maxWidth: {
    type: String,
    default: 'max-w-md'
  }
})

const emit = defineEmits(['close'])

const handleKeyDown = (e) => {
  if (e.key === 'Escape' && props.isOpen) {
    emit('close')
  }
}

watch(
  () => props.isOpen,
  (open) => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = open ? 'hidden' : ''
    }
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-4 bg-ink/40 dark:bg-black/60 backdrop-blur-sm"
        @click.self="emit('close')"
      >
        <div
          role="dialog"
          aria-modal="true"
          :aria-label="title || 'Dialog'"
          class="relative w-full max-h-[90dvh] flex flex-col rounded-modal bg-canvas dark:bg-[#1A1C21] p-5 sm:p-7 shadow-card border border-[var(--color-border)]"
          :class="maxWidth"
        >
          <!-- Header Modal -->
          <div class="shrink-0 flex items-center justify-between gap-4 pb-3 border-b border-[var(--color-border)]">
            <h3 class="text-base font-sans font-semibold text-ink dark:text-canvas truncate">
              {{ title }}
            </h3>
            <button
              type="button"
              class="p-1.5 rounded-full text-ink-muted hover:text-ink dark:hover:text-canvas transition cursor-pointer shrink-0"
              aria-label="Tutup"
              @click="emit('close')"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Body Modal -->
          <div class="overflow-y-auto scrollbar-none py-4 px-1 -mx-1 text-ink dark:text-canvas text-sm">
            <slot />
          </div>

          <!-- Footer Modal -->
          <div v-if="$slots.footer" class="shrink-0 pt-3 border-t border-[var(--color-border)] flex flex-wrap justify-end gap-2.5">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
