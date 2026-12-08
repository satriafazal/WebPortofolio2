<script setup>
const sampleMembers = [
  { id: 1, name: 'Satria' },
  { id: 2, name: 'Fahri' },
  { id: 3, name: 'Dimas' },
  { id: 4, name: 'Hakam' },
  { id: 5, name: 'Alizha' },
  { id: 6, name: 'Khansa' },
]
</script>

<template>
  <section class="max-w-[1280px] mx-auto px-6 py-16 md:py-20 space-y-10">
    <div class="space-y-3 max-w-2xl">
      <div class="font-mono text-xs text-ink-muted uppercase tracking-widest">
        [ /team &bull; Placeholder ]
      </div>
      <h1 class="text-3xl sm:text-4xl font-sans font-semibold tracking-tightest text-ink dark:text-canvas">
        Profil Tim Kelompok 2
      </h1>
      <p class="text-sm sm:text-base text-ink-muted leading-relaxed">
        Halaman placeholder untuk daftar 6 anggota tim. Konten lengkap dan integrasi data akan dikembangkan pada issue berikutnya.
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <router-link
        v-for="member in sampleMembers"
        :key="member.id"
        :to="`/team/${member.id}`"
        class="p-5 rounded-2xl border border-[var(--color-border)] bg-surface-subtle dark:bg-[#1A1C21] hover:border-ink/30 dark:hover:border-canvas/30 transition-colors flex items-center justify-between"
      >
        <div>
          <div class="text-xs font-mono text-ink-muted">Anggota #{{ member.id }}</div>
          <div class="mt-1 text-base font-medium text-ink dark:text-canvas">{{ member.name }}</div>
        </div>
        <span class="text-xs font-mono text-ink-muted">Detail &rarr;</span>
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
