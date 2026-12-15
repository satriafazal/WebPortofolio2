<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { apiService } from '@/services/api'
import { useTeamStore } from '@/stores/team'
import BaseBadge from '@/components/common/BaseBadge.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseModal from '@/components/common/BaseModal.vue'

const teamStore = useTeamStore()

const avatarErrors = reactive({})

const fetchMembers = (force = false) => {
  teamStore.fetchMembers({ force })
}

const getInitials = (name) => {
  const clean = (name || '').trim()
  if (!clean) return '?'
  const parts = clean.split(/\s+/)
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : clean.slice(0, 2).toUpperCase()
}

const onSimulateErrorChanged = () => {
  fetchMembers(true)
}

onMounted(() => {
  fetchMembers(false)
  if (typeof window !== 'undefined') {
    window.addEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('simulate-error-changed', onSimulateErrorChanged)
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
          class="p-4 rounded-2xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] text-ink-secondary dark:text-ink-muted text-xs font-sans flex items-center gap-3"
        >
          <span class="w-2 h-2 rounded-full bg-ink dark:bg-canvas animate-pulse shrink-0"></span>
          <span>Sedang mengirim pesan Anda ke server API...</span>
        </div>

        <!-- Feedback Status: Sukses -->
        <div
          v-else-if="submitStatus === 'success' && submittedSummary"
          role="status"
          aria-live="polite"
          class="p-4 sm:p-5 rounded-2xl bg-surface-subtle dark:bg-[#20232A] border border-success/25 dark:border-emerald-500/30 text-xs font-sans flex items-start justify-between gap-3"
        >
          <div class="flex items-start gap-3 min-w-0">
            <span class="mt-1 w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
            <div class="space-y-1 leading-relaxed min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-semibold text-ink dark:text-canvas">Pesan berhasil dikirim.</p>
                <BaseBadge variant="success">Tercatat</BaseBadge>
              </div>
              <p class="text-ink-muted text-safe">
                Balasan untuk <span class="font-medium text-ink dark:text-canvas">{{ submittedSummary.name }}</span> akan dikirimkan ke
                <span class="font-medium text-ink dark:text-canvas">{{ submittedSummary.email }}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            class="text-ink-muted hover:text-ink dark:hover:text-canvas transition cursor-pointer shrink-0 p-1 -m-1 rounded-full"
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
          class="p-4 sm:p-5 rounded-2xl bg-surface-subtle dark:bg-[#20232A] border border-red-500/25 dark:border-red-500/30 text-xs font-sans flex items-start gap-3"
        >
          <span class="mt-1 w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
          <div class="space-y-1 min-w-0">
            <p class="font-semibold text-ink dark:text-canvas">
              {{ serverError ? 'Gagal mengirim pesan' : 'Data formulir belum lengkap atau belum sesuai' }}
            </p>
            <p class="text-ink-muted leading-relaxed text-safe">
              {{ serverError || 'Periksa kembali kolom yang ditandai sebelum mengirim pesan.' }}
            </p>
          </div>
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

      <!-- Kolom Kanan: Kontak Anggota -->
      <aside class="lg:col-span-5 space-y-6">

        <!-- Kontak langsung per anggota -->
        <div
          draggable="false"
          class="bg-surface-subtle dark:bg-[#181A20] p-6 sm:p-8 rounded-card border border-[var(--color-border)] shadow-card space-y-5 select-none"
          @dragstart.prevent
        >
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-base font-sans font-semibold text-ink dark:text-canvas">
              Kontak Anggota
            </h3>
            <router-link
              to="/team"
              draggable="false"
              class="text-xs font-sans text-ink-muted hover:text-ink dark:hover:text-canvas transition"
            >
              Profil Tim &rarr;
            </router-link>
          </div>

          <!-- Loading Skeleton -->
          <div v-if="teamStore.loading" class="space-y-3">
            <div
              v-for="i in 6"
              :key="i"
              class="h-14 rounded-xl animate-shimmer border border-[var(--color-border)]"
            ></div>
          </div>

          <!-- Error State -->
          <div
            v-else-if="teamStore.error"
            class="p-4 rounded-xl bg-canvas dark:bg-[#20232A] border border-[var(--color-border)] text-xs text-ink-muted space-y-2.5"
          >
            <p>{{ teamStore.error }}</p>
            <BaseButton variant="secondary" size="sm" @click="fetchMembers(true)">
              Coba Lagi
            </BaseButton>
          </div>

          <!-- Empty State -->
          <div
            v-else-if="teamStore.members.length === 0"
            class="p-4 rounded-xl bg-canvas dark:bg-[#20232A] border border-[var(--color-border)] text-xs text-ink-muted"
          >
            Data kontak anggota belum tersedia.
          </div>

          <!-- Daftar Anggota -->
          <div v-else class="space-y-2.5 font-sans">
            <div
              v-for="member in teamStore.members"
              :key="member.id"
              draggable="false"
              class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 p-3.5 rounded-xl bg-canvas dark:bg-[#20232A] border border-[var(--color-border)]"
            >
              <router-link
                :to="`/team/${member.id}`"
                draggable="false"
                class="flex items-center gap-3 min-w-0 flex-1 basis-56 group"
              >
                <div class="w-9 h-9 rounded-full overflow-hidden border border-[var(--color-border)] bg-surface-muted dark:bg-[#282C35] flex items-center justify-center shrink-0">
                  <img
                    v-if="member.avatar && !avatarErrors[member.id]"
                    :src="member.avatar"
                    :alt="member.name"
                    loading="lazy"
                    draggable="false"
                    class="w-full h-full object-cover"
                    @error="avatarErrors[member.id] = true"
                  />
                  <span v-else class="text-[11px] font-mono font-semibold text-ink-secondary dark:text-ink-muted">
                    {{ getInitials(member.name) }}
                  </span>
                </div>
                <div class="min-w-0">
                  <div class="text-sm font-medium leading-snug text-ink dark:text-canvas text-safe group-hover:underline">
                    {{ member.name }}
                  </div>
                  <div class="text-xs text-ink-muted leading-snug text-safe">
                    {{ member.role }}
                  </div>
                </div>
              </router-link>

              <div class="flex items-center gap-1.5 text-xs text-ink-muted shrink-0 ml-12 sm:ml-0">
                <a
                  v-if="member.email"
                  :href="`mailto:${member.email}`"
                  :title="member.email"
                  :aria-label="`Email ${member.name}`"
                  draggable="false"
                  class="px-3 py-1.5 rounded-full border border-[var(--color-border)] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 hover:border-ink/30 dark:hover:border-white/30 hover:text-ink dark:hover:text-canvas transition"
                >
                  Email
                </a>
                <a
                  v-if="member.github"
                  :href="member.github"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`GitHub ${member.name}`"
                  draggable="false"
                  class="px-3 py-1.5 rounded-full border border-[var(--color-border)] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 hover:border-ink/30 dark:hover:border-white/30 hover:text-ink dark:hover:text-canvas transition"
                >
                  GH
                </a>
                <a
                  v-if="member.linkedin"
                  :href="member.linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`LinkedIn ${member.name}`"
                  draggable="false"
                  class="px-3 py-1.5 rounded-full border border-[var(--color-border)] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 hover:border-ink/30 dark:hover:border-white/30 hover:text-ink dark:hover:text-canvas transition"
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
      <div class="space-y-4 py-1 font-sans">
        <div class="flex items-center gap-2">
          <BaseBadge variant="success">
            <span class="inline-flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Berhasil Diterima</span>
            </span>
          </BaseBadge>
        </div>

        <p class="text-sm text-ink-muted leading-relaxed">
          Terima kasih<span v-if="submittedSummary?.name">, <strong class="font-medium text-ink dark:text-canvas">{{ submittedSummary.name }}</strong></span>.
          Pesan Anda sudah tersimpan dan akan segera kami balas.
        </p>

        <div
          v-if="submittedSummary"
          class="rounded-2xl bg-surface-subtle dark:bg-[#20232A] border border-[var(--color-border)] divide-y divide-[var(--color-border)] text-xs"
        >
          <div class="px-4 py-2.5 flex items-start justify-between gap-3">
            <span class="text-[11px] uppercase tracking-wider text-ink-muted shrink-0">Subjek</span>
            <span class="font-medium text-ink dark:text-canvas text-right text-safe">{{ submittedSummary.subject }}</span>
          </div>
          <div class="px-4 py-2.5 flex items-start justify-between gap-3">
            <span class="text-[11px] uppercase tracking-wider text-ink-muted shrink-0">Email Balasan</span>
            <span class="font-medium text-ink dark:text-canvas text-right text-safe">{{ submittedSummary.email }}</span>
          </div>
          <div class="px-4 py-2.5 space-y-1">
            <span class="block text-[11px] uppercase tracking-wider text-ink-muted">Ringkasan Pesan</span>
            <p class="text-ink dark:text-canvas leading-relaxed line-clamp-3 text-safe">
              {{ submittedSummary.message }}
            </p>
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
