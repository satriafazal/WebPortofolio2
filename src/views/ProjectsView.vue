<script setup>
const sampleProjects = [
  { id: 1, title: 'Proyek Placeholder #1' },
  { id: 2, title: 'Proyek Placeholder #2' },
  { id: 3, title: 'Proyek Placeholder #3' },
]
</script>

<template>
  <section class="max-w-[1280px] mx-auto px-6 py-16 md:py-20 space-y-10">
    <div class="space-y-3 max-w-2xl">
      <div class="font-mono text-xs text-ink-muted uppercase tracking-widest">
        [ /projects &bull; Placeholder ]
      </div>
      <h1 class="text-3xl sm:text-4xl font-sans font-semibold tracking-tightest text-ink dark:text-canvas">
        Showcase Proyek
      </h1>
      <p class="text-sm sm:text-base text-ink-muted leading-relaxed">
        Halaman placeholder untuk showcase proyek, pencarian, dan filter kategori yang akan dikembangkan pada issue berikutnya.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <router-link
        v-for="project in sampleProjects"
        :key="project.id"
        :to="`/projects/${project.id}`"
        class="p-6 rounded-2xl border border-[var(--color-border)] bg-surface-subtle dark:bg-[#1A1C21] hover:border-ink/30 dark:hover:border-canvas/30 transition-colors space-y-2"
      >
        <div class="text-xs font-mono text-ink-muted">PRJ-0{{ project.id }}</div>
        <div class="text-base font-medium text-ink dark:text-canvas">{{ project.title }}</div>
        <div class="text-xs font-mono text-ink-muted pt-2">Lihat detail &rarr;</div>
      </router-link>
    </div>

    <div>
      <router-link
        to="/"
        class="inline-flex items-center text-xs font-mono text-ink-muted hover:text-ink dark:hover:text-canvas transition-colors"
      >
        &larr; Kembali ke Overview
      </router-link>
    </div>
  </section>
</template>
