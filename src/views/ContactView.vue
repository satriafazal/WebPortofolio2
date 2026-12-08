<template>
  <section class="max-w-[1280px] mx-auto px-6 py-16 md:py-20 space-y-8">
    <div class="space-y-3 max-w-2xl">
      <div class="font-mono text-xs text-ink-muted uppercase tracking-widest">
        [ /contact &bull; Placeholder ]
      </div>
      <h1 class="text-3xl sm:text-4xl font-sans font-semibold tracking-tightest text-ink dark:text-canvas">
        Kontak &amp; Kolaborasi
      </h1>
      <p class="text-sm sm:text-base text-ink-muted leading-relaxed">
        Halaman placeholder untuk formulir kontak dan validasi pesan yang akan dikembangkan pada issue berikutnya.
      </p>
    </div>

    <div class="max-w-xl p-6 rounded-2xl border border-[var(--color-border)] bg-surface-subtle dark:bg-[#1A1C21] space-y-3">
      <div class="text-xs font-mono text-ink-muted uppercase tracking-wider">
        Email Resmi Kelompok
      </div>
      <a
        href="mailto:kelompok2@ui-lanjut.dev"
        class="inline-block text-base font-medium text-ink dark:text-canvas hover:underline"
      >
        kelompok2@ui-lanjut.dev
      </a>
    </div>

    <div>
      <router-link
        to="/"
        class="btn-multi-layer inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-medium"
      >
        Kembali ke Overview
      </router-link>
    </div>
  </section>
</template>
