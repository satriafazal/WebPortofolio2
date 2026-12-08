<template>
  <div class="min-h-[70dvh] flex items-center justify-center px-6 py-20 text-center">
    <div class="max-w-md space-y-5">
      <div class="font-mono text-xs text-ink-muted uppercase tracking-widest">
        [ 404 &bull; Not Found ]
      </div>

      <h1 class="text-3xl sm:text-4xl font-sans font-medium tracking-tightest text-ink dark:text-canvas">
        Halaman Tidak Ditemukan
      </h1>

      <p class="text-sm text-ink-muted leading-relaxed font-sans">
        Alamat URL yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>

      <div class="pt-3">
        <router-link
          to="/"
          class="btn-multi-layer inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-medium"
        >
          Kembali ke Overview
        </router-link>
      </div>
    </div>
  </div>
</template>
