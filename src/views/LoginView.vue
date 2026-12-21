<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { adminAuth } from '@/utils/adminAuth'
import { initTheme, toggleTheme } from '@/utils/theme'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseBadge from '@/components/common/BaseBadge.vue'

const route = useRoute()
const router = useRouter()

const form = reactive({
  username: '',
  password: ''
})

const errors = reactive({
  username: '',
  password: ''
})

const authError = ref('')
const isSubmitting = ref(false)
const isDark = ref(false)
const showPassword = ref(false)

onMounted(() => {
  isDark.value = initTheme()
})

const handleToggleTheme = () => {
  isDark.value = toggleTheme()
}

const validate = () => {
  errors.username = form.username.trim() ? '' : 'Username wajib diisi.'
  errors.password = form.password.trim() ? '' : 'Kata sandi wajib diisi.'
  return !errors.username && !errors.password
}

const handleLogin = async () => {
  authError.value = ''
  if (!validate()) return

  isSubmitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 200))
    adminAuth.login(form.username, form.password)
    const redirectTarget = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/teamcrud'
    router.replace(redirectTarget)
  } catch (err) {
    authError.value = err?.message || 'Gagal masuk. Periksa kembali kredensial Anda.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col justify-between max-w-[1280px] mx-auto px-4 sm:px-6 py-5 sm:py-8">
    <!-- Top standalone utility bar -->
    <div class="flex items-center justify-between">
      <router-link
        to="/"
        class="inline-flex items-center gap-1.5 text-xs font-sans text-ink-muted hover:text-ink dark:hover:text-canvas transition"
      >
        <span>&larr;</span>
        <span>Kembali ke Beranda</span>
      </router-link>

      <button
        type="button"
        class="p-2 rounded-full border border-[var(--color-border)] text-ink-muted hover:text-ink dark:hover:text-canvas hover:bg-surface-subtle dark:hover:bg-[#1E2028] transition cursor-pointer"
        aria-label="Toggle Theme"
        @click="handleToggleTheme"
      >
        <svg v-if="!isDark" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
        <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      </button>
    </div>

    <!-- Centered Login Card -->
    <div class="flex items-center justify-center py-8">
      <div class="w-full max-w-md bg-surface dark:bg-[#181A20] rounded-card border border-[var(--color-border)] shadow-card p-6 sm:p-9 space-y-6">
        <div class="space-y-2">
          <BaseBadge variant="neutral">Akses Internal Tim</BaseBadge>
          <h1 class="text-2xl sm:text-3xl font-sans font-medium tracking-tight text-ink dark:text-canvas">
            Masuk ke <span class="font-serif italic font-normal text-[1.1em]">Panel CRUD</span>
          </h1>
          <p class="text-xs sm:text-sm text-ink-muted leading-relaxed font-sans">
            Kelola data proyek, profil anggota tim, dan pesan masuk dalam satu panel.
          </p>
        </div>

        <!-- Error Alert -->
        <div
          v-if="authError"
          role="alert"
          class="p-4 rounded-2xl bg-surface-subtle dark:bg-[#20232A] border border-red-500/25 dark:border-red-500/30 text-xs font-sans flex items-start gap-3"
        >
          <span class="mt-1 w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
          <div class="space-y-0.5">
            <p class="font-semibold text-ink dark:text-canvas">Autentikasi Gagal</p>
            <p class="text-ink-muted leading-relaxed">{{ authError }}</p>
          </div>
        </div>

        <form class="space-y-4" novalidate @submit.prevent="handleLogin">
          <div>
            <label
              for="login-username"
              class="block text-xs font-sans font-medium text-ink dark:text-canvas mb-1.5 uppercase tracking-wide"
            >
              Username
            </label>
            <input
              id="login-username"
              v-model="form.username"
              name="username"
              type="text"
              autocomplete="username"
              :disabled="isSubmitting"
              placeholder="Masukkan username"
              class="w-full h-11 px-4 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas placeholder-ink-muted focus:border-ink/40 dark:focus:border-white/40 transition"
              :class="{ '!border-red-500 dark:!border-red-500/80': errors.username }"
            />
            <p v-if="errors.username" class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-sans">
              {{ errors.username }}
            </p>
          </div>

          <div>
            <label
              for="login-password"
              class="block text-xs font-sans font-medium text-ink dark:text-canvas mb-1.5 uppercase tracking-wide"
            >
              Kata Sandi
            </label>
            <div class="relative">
              <input
                id="login-password"
                v-model="form.password"
                name="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                :disabled="isSubmitting"
                placeholder="Masukkan kata sandi tim"
                class="w-full h-11 pl-4 pr-11 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas placeholder-ink-muted focus:border-ink/40 dark:focus:border-white/40 transition"
                :class="{ '!border-red-500 dark:!border-red-500/80': errors.password }"
              />
              <button
                type="button"
                class="absolute inset-y-0 right-0 px-3.5 flex items-center text-ink-muted hover:text-ink dark:hover:text-canvas transition cursor-pointer"
                :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'"
                @click="showPassword = !showPassword"
              >
                <svg v-if="!showPassword" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
            <p v-if="errors.password" class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-sans">
              {{ errors.password }}
            </p>
          </div>

          <BaseButton
            type="submit"
            variant="primary"
            size="lg"
            :loading="isSubmitting"
            class="w-full"
          >
            <span>{{ isSubmitting ? 'Memeriksa...' : 'Masuk ke /teamcrud' }}</span>
          </BaseButton>
        </form>
      </div>
    </div>

    <div aria-hidden="true">&nbsp;</div>
  </div>
</template>
