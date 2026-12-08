<script setup>
defineProps({
  variant: {
    type: String,
    default: 'neutral', // 'neutral' | 'accent' | 'success' | 'outline'
    validator: (v) => ['neutral', 'accent', 'success', 'outline'].includes(v)
  },
  clickable: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <span
    class="inline-flex items-center px-2.5 py-0.5 text-[11px] font-sans tracking-tight rounded-full transition-colors select-none"
    :class="[
      variant === 'accent' && 'bg-ink/5 dark:bg-canvas/10 text-ink dark:text-canvas border border-ink/15 dark:border-white/20',
      variant === 'success' && 'bg-success-subtle dark:bg-emerald-500/10 text-success dark:text-[var(--color-success)] border border-success/20 dark:border-emerald-500/25',
      variant === 'neutral' && 'bg-surface-subtle dark:bg-[#1E2026] text-ink-secondary dark:text-ink-muted border border-[var(--color-border)]',
      variant === 'outline' && 'border border-[var(--color-border)] text-ink-muted',
      clickable && 'cursor-pointer hover:border-ink hover:text-ink dark:hover:border-white/40 dark:hover:text-canvas active:scale-95'
    ]"
  >
    <slot />
  </span>
</template>
