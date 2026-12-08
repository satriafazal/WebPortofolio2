<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const memberId = computed(() => route.params.id)
</script>

<template>
  <section class="max-w-[1280px] mx-auto px-6 py-16 md:py-20 space-y-8">
    <div class="space-y-3 max-w-2xl">
      <div class="font-mono text-xs text-ink-muted uppercase tracking-widest">
        [ /team/{{ memberId }} &bull; Placeholder ]
      </div>
      <h1 class="text-3xl sm:text-4xl font-sans font-semibold tracking-tightest text-ink dark:text-canvas">
        Detail Profil Anggota #{{ memberId }}
      </h1>
      <p class="text-sm sm:text-base text-ink-muted leading-relaxed">
        Halaman placeholder untuk profil detail anggota tim dengan parameter rute <code class="font-mono text-xs px-1.5 py-0.5 rounded bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)]">id={{ memberId }}</code>.
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <router-link
        to="/team"
        class="btn-multi-layer inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-medium"
      >
        &larr; Kembali ke Tim
      </router-link>
      <router-link
        to="/"
        class="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-medium border border-[var(--color-border)] text-ink dark:text-canvas hover:opacity-80 transition-opacity"
      >
        Overview
      </router-link>
    </div>
  </section>
</template>
