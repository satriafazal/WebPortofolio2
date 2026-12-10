<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { apiService } from '@/services/api'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseModal from '@/components/common/BaseModal.vue'

const teamLinks = [
  {
    key: 'email',
    label: 'Email',
    value: 'kelompok2@ui-lanjut.dev',
    href: 'mailto:kelompok2@ui-lanjut.dev',
    external: false
  },
  {
    key: 'github',
    label: 'GitHub',
    value: 'github.com/satriafazal/WebPortofolio2',
    href: 'https://github.com/satriafazal/WebPortofolio2',
    external: true
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    value: 'linkedin.com',
    href: 'https://www.linkedin.com',
    external: true
  }
]

const members = ref([])
const membersLoading = ref(true)
const membersError = ref(null)
const avatarErrors = reactive({})

const fetchMembers = async () => {
  membersLoading.value = true
  membersError.value = null
  try {
    const res = await apiService.getTeamMembers()
    members.value = Array.isArray(res?.data) ? res.data : []
  } catch (err) {
    membersError.value = err?.message || 'Gagal memuat daftar kontak anggota.'
  } finally {
    membersLoading.value = false
  }
}

const getInitials = (name) => {
  const clean = (name || '').trim()
  if (!clean) return '?'
  const parts = clean.split(/\s+/)
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : clean.slice(0, 2).toUpperCase()
}

onMounted(() => {
  fetchMembers()
  if (typeof window !== 'undefined') {
    window.addEventListener('simulate-error-changed', fetchMembers)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('simulate-error-changed', fetchMembers)
  }
})

const form = reactive({
  name: '',
  email: '',
  subject: '',
  message: ''
})

const errors = reactive({
  name: '',
  email: '',
  message: ''
})

const touched = reactive({
  name: false,
  email: false,
  message: false
})

const isSubmitting = ref(false)
const submitStatus = ref('idle') // 'idle' | 'loading' | 'success' | 'error'
const serverError = ref('')
const showSuccessModal = ref(false)
const submittedSummary = ref(null)

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const hasValidationErrors = computed(() =>
  Boolean(errors.name || errors.email || errors.message)
)

const validateField = (field) => {
  if (field === 'name') {
    const val = form.name.trim()
    if (!val) {
      errors.name = 'Nama lengkap wajib diisi.'
    } else if (val.length < 2) {
      errors.name = 'Nama minimal terdiri dari 2 karakter.'
    } else {
      errors.name = ''
    }
    return !errors.name
  }

  if (field === 'email') {
    const val = form.email.trim()
    if (!val) {
      errors.email = 'Alamat email wajib diisi.'
    } else if (!EMAIL_PATTERN.test(val)) {
      errors.email = 'Format email tidak valid (contoh: nama@domain.com).'
    } else {
      errors.email = ''
    }
    return !errors.email
  }

  if (field === 'message') {
    const val = form.message.trim()
    if (!val) {
      errors.message = 'Isi pesan wajib diisi.'
    } else if (val.length < 10) {
      errors.message = 'Isi pesan minimal 10 karakter.'
    } else {
      errors.message = ''
    }
    return !errors.message
  }

  return true
}

const handleBlur = (field) => {
  touched[field] = true
  validateField(field)
}

const handleInput = (field) => {
  if (submitStatus.value === 'success') {
    submitStatus.value = 'idle'
  }
  if (serverError.value) {
    serverError.value = ''
    if (submitStatus.value === 'error') {
      submitStatus.value = 'idle'
    }
  }
  if (field && (touched[field] || errors[field])) {
    validateField(field)
    if (submitStatus.value === 'error' && !serverError.value && !hasValidationErrors.value) {
      submitStatus.value = 'idle'
    }
  }
}

const focusFirstInvalidField = () => {
  if (typeof document === 'undefined') return
  const firstId = errors.name
    ? 'contact-name'
    : errors.email
      ? 'contact-email'
      : errors.message
        ? 'contact-message'
        : null
  if (firstId) {
    document.getElementById(firstId)?.focus()
  }
}

const validateForm = () => {
  touched.name = true
  touched.email = true
  touched.message = true

  const isNameValid = validateField('name')
  const isEmailValid = validateField('email')
  const isMessageValid = validateField('message')

  return isNameValid && isEmailValid && isMessageValid
}

const handleSubmit = async () => {
  serverError.value = ''

  if (!validateForm()) {
    submitStatus.value = 'error'
    focusFirstInvalidField()
    return
  }

  isSubmitting.value = true
  submitStatus.value = 'loading'

  const payload = {
    name: form.name.trim(),
    email: form.email.trim(),
    subject: form.subject.trim() || 'Pertanyaan Umum',
    message: form.message.trim()
  }

  try {
    await apiService.submitContact(payload)

    submittedSummary.value = payload
    submitStatus.value = 'success'
    showSuccessModal.value = true

    form.name = ''
    form.email = ''
    form.subject = ''
    form.message = ''
    touched.name = false
    touched.email = false
    touched.message = false
    errors.name = ''
    errors.email = ''
    errors.message = ''
  } catch (err) {
    submitStatus.value = 'error'
    serverError.value = err?.message || 'Pengiriman pesan gagal. Silakan periksa koneksi lalu coba lagi.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="max-w-[1280px] mx-auto px-6 py-12 sm:py-16 space-y-12">

    <!-- Header Halaman -->
    <div class="max-w-3xl space-y-2 pb-2">
      <h1 class="text-3xl sm:text-5xl font-sans font-medium tracking-tightest text-ink dark:text-canvas">
        Hubungi <span class="font-serif italic font-normal text-[1.1em]">Kami</span>
      </h1>
      <p class="text-sm text-ink-muted leading-relaxed font-sans max-w-xl">
        Gunakan formulir di bawah untuk mengirim pertanyaan terkait proyek, diskusi teknis, atau keperluan tugas kepada Kelompok 2.
      </p>
    </div>

    <!-- Grid Utama -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

      <!-- Kolom Kiri: Formulir Kirim Pesan -->
      <section
        aria-labelledby="contact-form-heading"
        class="lg:col-span-7 bg-surface dark:bg-[#181A20] p-6 sm:p-9 rounded-card border border-[var(--color-border)] shadow-card space-y-6"
      >
        <div class="space-y-1">
          <h2 id="contact-form-heading" class="text-lg font-sans font-semibold text-ink dark:text-canvas">
            Kirim Pesan
          </h2>
          <p class="text-xs font-sans text-ink-muted">
            Kolom bertanda bintang (<span class="text-red-600 dark:text-red-400">*</span>) wajib diisi.
          </p>
        </div>

        <!-- Feedback Status: Loading -->
        <div
          v-if="submitStatus === 'loading'"
          role="status"
          aria-live="polite"
          class="p-4 rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink-secondary dark:text-ink-muted text-xs font-sans flex items-center gap-2.5"
        >
          <span class="w-2 h-2 rounded-full bg-ink dark:bg-canvas animate-pulse shrink-0"></span>
          <span>Sedang mengirim pesan Anda...</span>
        </div>

        <!-- Feedback Status: Sukses -->
        <div
          v-else-if="submitStatus === 'success' && submittedSummary"
          role="status"
          aria-live="polite"
          class="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-xs font-sans flex items-start justify-between gap-3"
        >
          <div class="space-y-0.5 leading-relaxed">
            <p class="font-semibold">Pesan berhasil dikirim.</p>
            <p>
              Balasan untuk <span class="font-medium">{{ submittedSummary.name }}</span> akan dikirimkan ke
              <span class="font-medium">{{ submittedSummary.email }}</span>.
            </p>
          </div>
          <button
            type="button"
            class="text-emerald-700 dark:text-emerald-300 hover:opacity-75 transition cursor-pointer shrink-0 p-0.5"
            aria-label="Tutup pemberitahuan sukses"
            @click="submitStatus = 'idle'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Feedback Status: Error Server / Validasi -->
        <div
          v-else-if="serverError || (submitStatus === 'error' && hasValidationErrors)"
          role="alert"
          class="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 text-xs font-sans space-y-1"
        >
          <p class="font-semibold">
            {{ serverError ? 'Gagal mengirim pesan' : 'Data formulir belum lengkap atau belum sesuai' }}
          </p>
          <p class="leading-relaxed">
            {{ serverError || 'Periksa kembali kolom yang ditandai sebelum mengirim pesan.' }}
          </p>
        </div>

        <form
          class="space-y-4"
          novalidate
          :aria-busy="isSubmitting ? 'true' : 'false'"
          @submit.prevent="handleSubmit"
        >
          <!-- Nama Lengkap -->
          <div>
            <label
              for="contact-name"
              class="block text-xs font-sans font-medium text-ink dark:text-canvas mb-1.5 uppercase tracking-wide"
            >
              Nama Lengkap <span class="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="contact-name"
              v-model="form.name"
              name="name"
              type="text"
              autocomplete="name"
              required
              :disabled="isSubmitting"
              :aria-invalid="errors.name ? 'true' : 'false'"
              :aria-describedby="errors.name ? 'contact-name-error' : undefined"
              placeholder="Nama lengkap Anda"
              class="w-full px-4 py-2.5 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas placeholder-ink-muted focus:border-ink/40 dark:focus:border-white/40 disabled:opacity-60 transition"
              :class="{ '!border-red-500 dark:!border-red-500/80': errors.name }"
              @blur="handleBlur('name')"
              @input="handleInput('name')"
            />
            <p
              v-if="errors.name"
              id="contact-name-error"
              role="alert"
              class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-sans"
            >
              {{ errors.name }}
            </p>
          </div>

          <!-- Alamat Email -->
          <div>
            <label
              for="contact-email"
              class="block text-xs font-sans font-medium text-ink dark:text-canvas mb-1.5 uppercase tracking-wide"
            >
              Alamat Email <span class="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="contact-email"
              v-model="form.email"
              name="email"
              type="email"
              autocomplete="email"
              required
              :disabled="isSubmitting"
              :aria-invalid="errors.email ? 'true' : 'false'"
              :aria-describedby="errors.email ? 'contact-email-error' : undefined"
              placeholder="nama@email.com"
              class="w-full px-4 py-2.5 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas placeholder-ink-muted focus:border-ink/40 dark:focus:border-white/40 disabled:opacity-60 transition"
              :class="{ '!border-red-500 dark:!border-red-500/80': errors.email }"
              @blur="handleBlur('email')"
              @input="handleInput('email')"
            />
            <p
              v-if="errors.email"
              id="contact-email-error"
              role="alert"
              class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-sans"
            >
              {{ errors.email }}
            </p>
          </div>

          <!-- Subjek (Opsional) -->
          <div>
            <label
              for="contact-subject"
              class="block text-xs font-sans font-medium text-ink dark:text-canvas mb-1.5 uppercase tracking-wide"
            >
              Subjek <span class="text-ink-muted font-normal normal-case">(opsional)</span>
            </label>
            <input
              id="contact-subject"
              v-model="form.subject"
              name="subject"
              type="text"
              :disabled="isSubmitting"
              placeholder="Misalnya: Diskusi Proyek Web"
              class="w-full px-4 py-2.5 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas placeholder-ink-muted focus:border-ink/40 dark:focus:border-white/40 disabled:opacity-60 transition"
              @input="handleInput()"
            />
          </div>

          <!-- Isi Pesan -->
          <div>
            <label
              for="contact-message"
              class="block text-xs font-sans font-medium text-ink dark:text-canvas mb-1.5 uppercase tracking-wide"
            >
              Isi Pesan <span class="text-red-600 dark:text-red-400">*</span>
            </label>
            <textarea
              id="contact-message"
              v-model="form.message"
              name="message"
              rows="5"
              required
              :disabled="isSubmitting"
              :aria-invalid="errors.message ? 'true' : 'false'"
              :aria-describedby="errors.message ? 'contact-message-error' : undefined"
              placeholder="Tulis pesan atau pertanyaan Anda (minimal 10 karakter)..."
              class="w-full px-4 py-2.5 text-sm rounded-xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink dark:text-canvas placeholder-ink-muted focus:border-ink/40 dark:focus:border-white/40 disabled:opacity-60 transition resize-y"
              :class="{ '!border-red-500 dark:!border-red-500/80': errors.message }"
              @blur="handleBlur('message')"
              @input="handleInput('message')"
            ></textarea>
            <p
              v-if="errors.message"
              id="contact-message-error"
              role="alert"
              class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-sans"
            >
              {{ errors.message }}
            </p>
          </div>

          <div class="pt-2">
            <BaseButton
              type="submit"
              variant="primary"
              size="lg"
              :loading="isSubmitting"
              class="w-full"
            >
              <span>{{ isSubmitting ? 'Mengirim pesan...' : 'Kirim Pesan' }}</span>
            </BaseButton>
          </div>
        </form>
      </section>

      <!-- Kolom Kanan: Info Kontak & Tautan Profesional Tim + Kontak Anggota -->
      <aside class="lg:col-span-5 space-y-6">

        <!-- Kartu 1: Info Kontak & Tautan Profesional Tim -->
        <div class="bg-surface-subtle dark:bg-[#181A20] p-6 sm:p-8 rounded-card border border-[var(--color-border)] shadow-card space-y-5">
          <div class="space-y-1">
            <h2 class="text-base font-sans font-semibold text-ink dark:text-canvas">
              Kontak &amp; Tautan Tim
            </h2>
            <p class="text-xs font-sans text-ink-muted leading-relaxed">
              Email resmi, repositori kode sumber, dan tautan profesional Kelompok 2.
            </p>
          </div>

          <div class="space-y-2.5 font-sans">
            <a
              v-for="item in teamLinks"
              :key="item.key"
              :href="item.href"
              :target="item.external ? '_blank' : undefined"
              :rel="item.external ? 'noopener noreferrer' : undefined"
              class="group flex items-center justify-between gap-3 p-3.5 rounded-xl bg-canvas dark:bg-[#20232A] border border-[var(--color-border)] hover:border-ink/30 dark:hover:border-white/30 transition"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 rounded-full bg-surface-muted dark:bg-[#282C35] border border-[var(--color-border)] flex items-center justify-center text-ink dark:text-canvas shrink-0">
                  <!-- Email Icon -->
                  <svg v-if="item.key === 'email'" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <!-- GitHub Icon -->
                  <svg v-else-if="item.key === 'github'" class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <!-- LinkedIn Icon -->
                  <svg v-else class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </div>

                <div class="min-w-0">
                  <div class="text-[11px] font-sans uppercase tracking-wider text-ink-muted">
                    {{ item.label }}
                  </div>
                  <div class="text-xs sm:text-sm font-medium text-ink dark:text-canvas truncate group-hover:underline">
                    {{ item.value }}
                  </div>
                </div>
              </div>

              <span class="text-xs text-ink-muted group-hover:text-ink dark:group-hover:text-canvas transition shrink-0" aria-hidden="true">
                {{ item.external ? '↗' : '→' }}
              </span>
            </a>
          </div>
        </div>

        <!-- Kartu 2: Kontak langsung per anggota -->
        <div class="bg-surface-subtle dark:bg-[#181A20] p-6 sm:p-8 rounded-card border border-[var(--color-border)] shadow-card space-y-5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-base font-sans font-semibold text-ink dark:text-canvas">
              Kontak Anggota
            </h3>
            <router-link
              to="/team"
              class="text-xs font-sans text-ink-muted hover:text-ink dark:hover:text-canvas transition"
            >
              Profil Tim &rarr;
            </router-link>
          </div>

          <!-- Loading Skeleton -->
          <div v-if="membersLoading" class="space-y-3">
            <div
              v-for="i in 6"
              :key="i"
              class="h-14 rounded-xl animate-shimmer border border-[var(--color-border)]"
            ></div>
          </div>

          <!-- Error State -->
          <div
            v-else-if="membersError"
            class="p-4 rounded-xl bg-canvas dark:bg-[#20232A] border border-[var(--color-border)] text-xs text-ink-muted space-y-2.5"
          >
            <p>{{ membersError }}</p>
            <BaseButton variant="secondary" size="sm" @click="fetchMembers">
              Coba Lagi
            </BaseButton>
          </div>

          <!-- Empty State -->
          <div
            v-else-if="members.length === 0"
            class="p-4 rounded-xl bg-canvas dark:bg-[#20232A] border border-[var(--color-border)] text-xs text-ink-muted"
          >
            Data kontak anggota belum tersedia.
          </div>

          <!-- Daftar Anggota -->
          <div v-else class="space-y-2.5 font-sans">
            <div
              v-for="member in members"
              :key="member.id"
              class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-canvas dark:bg-[#20232A] border border-[var(--color-border)]"
            >
              <router-link
                :to="`/team/${member.id}`"
                class="flex items-center gap-3 min-w-0 group"
              >
                <div class="w-9 h-9 rounded-full overflow-hidden border border-[var(--color-border)] bg-surface-muted dark:bg-[#282C35] flex items-center justify-center shrink-0">
                  <img
                    v-if="member.avatar && !avatarErrors[member.id]"
                    :src="member.avatar"
                    :alt="member.name"
                    loading="lazy"
                    class="w-full h-full object-cover"
                    @error="avatarErrors[member.id] = true"
                  />
                  <span v-else class="text-[11px] font-mono font-semibold text-ink-secondary dark:text-ink-muted">
                    {{ getInitials(member.name) }}
                  </span>
                </div>
                <div class="min-w-0">
                  <div class="text-sm font-medium text-ink dark:text-canvas truncate group-hover:underline">
                    {{ member.name }}
                  </div>
                  <div class="text-xs text-ink-muted truncate">
                    {{ member.role }}
                  </div>
                </div>
              </router-link>

              <div class="flex items-center gap-1.5 text-xs text-ink-muted shrink-0">
                <a
                  v-if="member.email"
                  :href="`mailto:${member.email}`"
                  :title="member.email"
                  :aria-label="`Email ${member.name}`"
                  class="px-2.5 py-1 rounded-full border border-[var(--color-border)] hover:border-ink/30 dark:hover:border-white/30 hover:text-ink dark:hover:text-canvas transition"
                >
                  Email
                </a>
                <a
                  v-if="member.github"
                  :href="member.github"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`GitHub ${member.name}`"
                  class="px-2.5 py-1 rounded-full border border-[var(--color-border)] hover:border-ink/30 dark:hover:border-white/30 hover:text-ink dark:hover:text-canvas transition"
                >
                  GH
                </a>
                <a
                  v-if="member.linkedin"
                  :href="member.linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`LinkedIn ${member.name}`"
                  class="px-2.5 py-1 rounded-full border border-[var(--color-border)] hover:border-ink/30 dark:hover:border-white/30 hover:text-ink dark:hover:text-canvas transition"
                >
                  LI
                </a>
              </div>
            </div>
          </div>
        </div>

      </aside>

    </div>

    <!-- Modal Konfirmasi Pengiriman -->
    <BaseModal
      :is-open="showSuccessModal"
      title="Pesan Terkirim"
      @close="showSuccessModal = false"
    >
      <div class="space-y-3 py-1 font-sans">
        <p class="text-sm text-ink dark:text-canvas leading-relaxed">
          Terima kasih<span v-if="submittedSummary?.name">, <strong>{{ submittedSummary.name }}</strong></span>.
          Pesan Anda sudah tercatat.
        </p>
        <div
          v-if="submittedSummary"
          class="p-3.5 rounded-xl bg-surface-subtle dark:bg-[#22252C] border border-[var(--color-border)] text-xs text-ink-muted space-y-1"
        >
          <div>
            <span class="text-ink dark:text-canvas font-medium">Subjek:</span>
            {{ submittedSummary.subject }}
          </div>
          <div>
            <span class="text-ink dark:text-canvas font-medium">Email balasan:</span>
            {{ submittedSummary.email }}
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="primary" size="sm" @click="showSuccessModal = false">
          Tutup
        </BaseButton>
      </template>
    </BaseModal>

  </div>
</template>
