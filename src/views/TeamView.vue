<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { apiService } from '@/services/api'
import MemberCard from '@/components/team/MemberCard.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const members = ref([])
const loading = ref(true)
const error = ref(null)

const fetchMembers = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await apiService.getTeamMembers()
    members.value = Array.isArray(res?.data) ? res.data : []
  } catch (err) {
    error.value = err?.message || 'Gagal memuat data anggota tim dari server.'
  } finally {
    loading.value = false
  }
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
</script>

<template>
  <div class="max-w-[1280px] mx-auto px-6 py-16 space-y-12">
    
    <!-- Editorial Header Section -->
    <div class="max-w-3xl space-y-2 pb-2">
      <h1 class="text-3xl sm:text-5xl font-sans font-medium tracking-tightest text-ink dark:text-canvas">
        Tim <span class="font-serif italic font-normal text-[1.1em]">Pengembang</span>
      </h1>
      <p class="text-sm text-ink-muted leading-relaxed font-sans max-w-xl">
        Enam anggota dengan fokus keahlian dan proyek masing-masing.
      </p>
    </div>

    <!-- Error State -->
    <div
      v-if="error"
      class="p-8 rounded-card border border-border text-center space-y-4"
    >
      <p class="text-sm font-sans text-ink-muted">{{ error }}</p>
      <BaseButton variant="primary" size="sm" @click="fetchMembers">
        Coba Lagi
      </BaseButton>
    </div>

    <!-- Loading State Skeleton -->
    <div v-else-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="i in 6"
        :key="i"
        class="bg-surface dark:bg-[#181A20] border border-border rounded-card p-7 animate-pulse space-y-4"
      >
        <div class="w-16 h-16 rounded-full bg-border animate-shimmer"></div>
        <div class="h-5 bg-border rounded-full w-1/2 animate-shimmer"></div>
        <div class="h-3.5 bg-border rounded-full w-1/3 animate-shimmer"></div>
        <div class="h-12 bg-border rounded-xl w-full animate-shimmer"></div>
      </div>
    </div>

    <!-- Grid ProfileCard 6 Anggota -->
    <div
      v-else-if="members.length === 0"
      class="p-8 rounded-card border border-border text-center text-sm font-sans text-ink-muted"
    >
      Belum ada data anggota tim.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <MemberCard
        v-for="member in members"
        :key="member.id"
        :member="member"
      />
    </div>

  </div>
</template>
