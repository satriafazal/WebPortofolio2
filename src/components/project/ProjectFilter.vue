<script setup>
defineProps({
  categories: {
    type: Array,
    required: true
  },
  activeCategory: {
    type: String,
    default: 'All'
  }
})

defineEmits(['select'])
</script>

<template>
  <div
    role="group"
    aria-label="Filter kategori proyek"
    class="flex items-center gap-2 overflow-x-auto p-1 -m-1 scrollbar-none"
  >
    <button
      v-for="cat in categories"
      :key="cat"
      type="button"
      draggable="false"
      :aria-pressed="(activeCategory || 'All').toLowerCase() === String(cat).toLowerCase()"
      class="px-4 py-2 text-xs font-medium rounded-full whitespace-nowrap transition-all duration-150 cursor-pointer border select-none active:scale-95"
      :class="[
        (activeCategory || 'All').toLowerCase() === String(cat).toLowerCase()
          ? 'bg-ink text-canvas dark:bg-canvas dark:text-ink border-ink dark:border-canvas shadow-subtle'
          : 'bg-surface-subtle dark:bg-[#181A20] text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas border-[var(--color-border)] hover:border-ink/20 dark:hover:border-white/25'
      ]"
      @click="$emit('select', cat)"
      @dragstart.prevent
    >
      {{ cat }}
    </button>
  </div>
</template>
