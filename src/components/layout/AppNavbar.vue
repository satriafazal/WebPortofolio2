<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { apiService } from '@/services/api'

const route = useRoute()

const isMobileMenuOpen = ref(false)
const isDarkMode = ref(false)
const isSimulatingError = ref(apiService.isSimulatingError())

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

const applyTheme = (dark) => {
  isDarkMode.value = dark
  if (dark) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

const toggleDarkMode = () => {
  const nextDark = !isDarkMode.value
  applyTheme(nextDark)
  localStorage.setItem('theme', nextDark ? 'dark' : 'light')
}

const toggleErrorSimulation = () => {
  isSimulatingError.value = !isSimulatingError.value
  apiService.setSimulateError(isSimulatingError.value)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('simulate-error-changed', { detail: isSimulatingError.value }))
  }
}

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  applyTheme(savedTheme === 'dark' || (!savedTheme && prefersDark))
  isSimulatingError.value = apiService.isSimulatingError()
})

const navLinks = [
  { name: 'Overview', path: '/' },
  { name: 'Tim Kami', path: '/team' },
  { name: 'Showcase Proyek', path: '/projects' },
  { name: 'Kontak', path: '/contact' },
]

// Tutup drawer mobile setiap kali rute berubah (termasuk tombol Back browser)
watch(() => route.fullPath, closeMobileMenu)

const isActive = (path) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <header
    class="fixed top-0 left-0 right-0 z-[100] h-16 border-b border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-md select-none transition-colors duration-200"
  >
    <div class="max-w-[1280px] mx-auto px-6 h-full flex items-center justify-between">
      <!-- Brand Logo / Typographic Wordmark: KELOMPOK 2 -->
      <router-link
        to="/"
        class="flex items-center gap-3 group"
        @click="closeMobileMenu"
      >
        <div class="flex items-baseline gap-2">
          <span class="font-sans font-bold text-base tracking-tight text-ink dark:text-canvas">
            KELOMPOK 2
          </span>
        </div>
      </router-link>

      <!-- Desktop Nav -->
      <nav aria-label="Navigasi utama" class="hidden md:flex items-center gap-1 bg-surface-subtle dark:bg-[#1A1C21] p-1 rounded-full border border-[var(--color-border)]">
        <router-link
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          class="px-4 py-1.5 rounded-full text-xs font-medium transition-colors"
          :aria-current="isActive(link.path) ? 'page' : undefined"
          :class="[
            isActive(link.path)
              ? 'bg-white dark:bg-[#252830] text-ink dark:text-canvas font-semibold shadow-subtle'
              : 'text-ink-secondary dark:text-ink-muted hover:text-ink dark:hover:text-canvas'
          ]"
        >
          {{ link.name }}
        </router-link>
      </nav>

      <!-- Right Action Items -->
      <div class="hidden md:flex items-center gap-3">
        <!-- API Test Simulation -->
        <button
          type="button"
          @click="toggleErrorSimulation"
          class="px-3 py-1 text-[11px] font-sans rounded-full bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)] text-ink-muted hover:text-ink dark:hover:text-canvas transition-colors flex items-center gap-2 cursor-pointer"
          :class="isSimulatingError && '!bg-red-500/10 !border-red-500/30 !text-red-600 dark:!text-red-400 font-semibold'"
          title="Simulasi kegagalan MockAPI (status 500) untuk menguji penanganan error"
        >
          <span class="w-2 h-2 rounded-full" :class="isSimulatingError ? 'bg-red-500' : 'bg-emerald-500'"></span>
          MockAPI: {{ isSimulatingError ? '500 Error' : '200 OK' }}
        </button>

        <!-- Dark/Light Mode -->
        <button
          type="button"
          @click="toggleDarkMode"
          class="p-2 rounded-full text-ink-muted hover:text-ink dark:hover:text-canvas bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)] transition-colors cursor-pointer"
          aria-label="Toggle Theme"
        >
          <svg v-if="!isDarkMode" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
          <svg v-else class="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </button>

        <!-- CTA Button -->
        <router-link
          to="/contact"
          class="btn-multi-layer inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-medium"
        >
          Hubungi Kami
        </router-link>
      </div>

      <!-- Mobile Actions -->
      <div class="flex items-center gap-2 md:hidden">
        <button
          type="button"
          @click="toggleDarkMode"
          class="p-2.5 rounded-lg text-ink-muted hover:text-ink dark:hover:text-canvas bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)] transition-colors cursor-pointer"
          aria-label="Toggle Theme"
        >
          <svg v-if="!isDarkMode" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
          <svg v-else class="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </button>

        <button
          type="button"
          @click="toggleMobileMenu"
          :aria-expanded="isMobileMenuOpen"
          class="p-2 rounded-lg text-ink dark:text-canvas bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)]"
          aria-label="Menu"
        >
          <svg v-if="!isMobileMenuOpen" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile Drawer -->
    <div
      v-if="isMobileMenuOpen"
      class="md:hidden bg-[var(--color-bg)] border-b border-[var(--color-border)] px-6 py-5 space-y-2 shadow-xl"
    >
      <router-link
        v-for="link in navLinks"
        :key="link.path"
        :to="link.path"
        class="block py-2.5 px-3 -mx-3 rounded-lg text-sm font-medium transition-colors"
        :class="[
          isActive(link.path)
            ? 'bg-surface-muted dark:bg-[#1A1C21] text-ink dark:text-canvas font-semibold'
            : 'text-ink-secondary dark:text-ink-muted hover:bg-black/5 dark:hover:bg-white/5'
        ]"
        :aria-current="isActive(link.path) ? 'page' : undefined"
        @click="closeMobileMenu"
      >
        {{ link.name }}
      </router-link>

      <div class="pt-3 flex flex-col gap-2">
        <button
          type="button"
          @click="toggleErrorSimulation"
          class="py-2 px-3 text-xs rounded-full bg-surface-subtle dark:bg-[#1A1C21] border border-[var(--color-border)] text-center font-sans flex items-center justify-center gap-2 cursor-pointer"
          :class="isSimulatingError ? '!bg-red-500/10 !border-red-500/30 !text-red-600 dark:!text-red-400 font-semibold' : 'text-ink-muted'"
        >
          <span class="w-2 h-2 rounded-full" :class="isSimulatingError ? 'bg-red-500' : 'bg-emerald-500'"></span>
          MockAPI: {{ isSimulatingError ? '500 Error' : '200 OK' }}
        </button>
        <router-link
          to="/contact"
          class="btn-multi-layer w-full inline-flex items-center justify-center px-4 py-2.5 rounded-full text-sm font-medium"
          @click="closeMobileMenu"
        >
          Hubungi Kami
        </router-link>
      </div>
    </div>
  </header>
</template>
