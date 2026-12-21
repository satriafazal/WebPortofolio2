<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  toast: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['dismiss'])

const remainingMs = ref(0)
const isPaused = ref(false)
let timerId = null
let lastTick = 0

const totalDurationMs = computed(() => {
  if (!props.toast) return 0
  return Number(props.toast.durationMs) || (props.toast.type === 'error' ? 6000 : 4000)
})

const clearTimer = () => {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
}

const handleDismiss = () => {
  clearTimer()
  remainingMs.value = 0
  isPaused.value = false
  emit('dismiss')
}

const startTimer = (duration) => {
  clearTimer()
  remainingMs.value = duration
  isPaused.value = false
  lastTick = Date.now()
  timerId = setInterval(() => {
    if (isPaused.value || !props.toast) {
      lastTick = Date.now()
      return
    }
    const now = Date.now()
    const elapsed = now - lastTick
    lastTick = now
    remainingMs.value = Math.max(0, remainingMs.value - elapsed)
    if (remainingMs.value <= 0) {
      handleDismiss()
    }
  }, 50)
}

watch(
  () => props.toast,
  (val) => {
    if (val) {
      startTimer(Number(val.durationMs) || (val.type === 'error' ? 6000 : 4000))
    } else {
      clearTimer()
      remainingMs.value = 0
      isPaused.value = false
    }
  },
  { immediate: true }
)

onUnmounted(clearTimer)

const progressPercent = computed(() => {
  if (!totalDurationMs.value) return 0
  return Math.max(0, Math.min(100, (remainingMs.value / totalDurationMs.value) * 100))
})

const secondsLeft = computed(() => Math.max(1, Math.ceil(remainingMs.value / 1000)))
</script>

<template>
  <Teleport to="body">
    <div class="fixed top-4 sm:top-6 inset-x-4 z-[260] flex justify-center pointer-events-none">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2 scale-[0.98]"
        enter-to-class="opacity-100 translate-y-0 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0 scale-100"
        leave-to-class="opacity-0 -translate-y-2 scale-[0.98]"
      >
        <div
          v-if="toast"
          :key="toast.id || toast.message"
          role="status"
          aria-live="polite"
          class="pointer-events-auto w-full max-w-[400px] rounded-xl bg-surface dark:bg-[#1A1C22] border border-[var(--color-border)] shadow-card overflow-hidden font-sans"
          @mouseenter="isPaused = true"
          @mouseleave="isPaused = false"
        >
          <div class="px-4 py-3.5 flex items-start gap-3">
            <span
              class="mt-0.5 shrink-0"
              :class="toast.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'"
            >
              <svg v-if="toast.type === 'success'" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>

            <div class="flex-1 min-w-0 space-y-0.5">
              <p class="text-[13px] font-semibold text-ink dark:text-canvas leading-snug">
                {{ toast.title }}
              </p>
              <p class="text-xs text-ink-muted leading-relaxed text-safe">
                {{ toast.message }}
              </p>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <span class="text-[10px] font-mono text-ink-muted tabular-nums">
                {{ isPaused ? 'jeda' : `${secondsLeft}s` }}
              </span>
              <button
                type="button"
                class="p-1 -mr-1 rounded-md text-ink-muted hover:text-ink dark:hover:text-canvas hover:bg-surface-subtle dark:hover:bg-white/5 transition cursor-pointer"
                aria-label="Tutup notifikasi"
                @click="handleDismiss"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div class="h-[2px] w-full bg-surface-subtle dark:bg-white/5">
            <div
              class="h-full transition-[width] duration-75 ease-linear"
              :class="toast.type === 'success' ? 'bg-ink dark:bg-canvas' : 'bg-red-500'"
              :style="{ width: `${progressPercent}%` }"
            ></div>
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
