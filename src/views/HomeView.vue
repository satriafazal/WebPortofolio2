<script setup>
const teamMembers = [
  { id: 1, name: 'Satria' },
  { id: 2, name: 'Fahri' },
  { id: 3, name: 'Dimas' },
  { id: 4, name: 'Hakam' },
  { id: 5, name: 'Alizha' },
  { id: 6, name: 'Khansa' },
]

const highlights = [
  { label: 'Anggota Tim', value: '06', to: '/team' },
  { label: 'Showcase Proyek', value: '18', to: '/projects' },
  { label: 'Tech Stack', value: 'Vue 3', to: '/projects' },
]
</script>

<template>
  <section class="max-w-[1280px] mx-auto px-6 py-16 md:py-24 space-y-16">
    <!-- Hero Editorial Header -->
    <div class="max-w-3xl space-y-6">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)] text-xs font-mono text-ink-muted">
        <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
        <span>KELOMPOK 2 &bull; UI LANJUT</span>
      </div>

      <h1 class="text-4xl sm:text-5xl md:text-6xl font-sans font-semibold tracking-tightest leading-[1.08] text-ink dark:text-canvas">
        Portofolio Kolaboratif
        <span class="font-serif italic font-normal text-ink-secondary dark:text-ink-muted">
          Pengembang Web
        </span>
      </h1>

      <p class="text-base sm:text-lg text-ink-muted leading-relaxed max-w-2xl">
        Fondasi website portofolio Kelompok 2 menggunakan Vue 3, Vue Router, Pinia, dan Tailwind CSS dengan pendekatan desain Swiss International Style.
      </p>

      <div class="flex flex-wrap items-center gap-3 pt-2">
        <router-link
          to="/projects"
          class="btn-multi-layer inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium"
        >
          Jelajahi Proyek
        </router-link>
        <router-link
          to="/team"
          class="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium border border-[var(--color-border)] bg-surface-subtle dark:bg-[#1A1C21] text-ink dark:text-canvas hover:opacity-80 transition-opacity"
        >
          Kenali Tim Kami
        </router-link>
        <router-link
          to="/contact"
          class="inline-flex items-center justify-center px-5 py-3 rounded-full text-sm font-medium text-ink-muted hover:text-ink dark:hover:text-canvas transition-colors"
        >
          Kontak &rarr;
        </router-link>
      </div>
    </div>

    <!-- Summary Metrics -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--color-border)]">
      <router-link
        v-for="item in highlights"
        :key="item.label"
        :to="item.to"
        class="p-6 rounded-2xl border border-[var(--color-border)] bg-surface-subtle dark:bg-[#1A1C21] hover:border-ink/30 dark:hover:border-canvas/30 transition-colors"
      >
        <div class="text-xs font-mono text-ink-muted uppercase tracking-wider">
          {{ item.label }}
        </div>
        <div class="mt-2 text-3xl font-sans font-semibold tracking-tight text-ink dark:text-canvas">
          {{ item.value }}
        </div>
      </router-link>
    </div>

    <!-- Lightweight Team Preview -->
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xs font-mono uppercase tracking-wider text-ink-muted">
          Anggota Kelompok 2
        </h2>
        <router-link
          to="/team"
          class="text-xs font-mono text-ink dark:text-canvas hover:underline"
        >
          Lihat Semua &rarr;
        </router-link>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        <router-link
          v-for="member in teamMembers"
          :key="member.id"
          :to="`/team/${member.id}`"
          class="p-4 rounded-xl border border-[var(--color-border)] bg-surface-subtle dark:bg-[#1A1C21] hover:border-ink/30 dark:hover:border-canvas/30 transition-colors"
        >
          <div class="text-[11px] font-mono text-ink-muted">0{{ member.id }}</div>
          <div class="mt-1 text-sm font-medium text-ink dark:text-canvas">{{ member.name }}</div>
        </router-link>
      </div>
    </div>
  </section>
</template>
