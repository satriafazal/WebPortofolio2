<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useTeamStore } from '@/stores/team'
import MemberCard from '@/components/team/MemberCard.vue'
import StateLoading from '@/components/common/StateLoading.vue'
import StateError from '@/components/common/StateError.vue'
import StateEmpty from '@/components/common/StateEmpty.vue'

const teamStore = useTeamStore()

const fetchTeam = (force = false) => {
  teamStore.fetchMembers({ force })
}

const onSimulateErrorChanged = () => {
  fetchTeam(true)
}

onMounted(() => {
  fetchTeam(false)
  if (typeof window !== 'undefined') {
    window.addEventListener('simulate-error-changed', onSimulateErrorChanged)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('simulate-error-changed', onSimulateErrorChanged)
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
    <StateError
      v-if="teamStore.error"
      title="Gagal Memuat Profil Tim"
      :message="teamStore.error"
      @retry="fetchTeam(true)"
    />

    <!-- Loading State Skeleton -->
    <StateLoading
      v-else-if="teamStore.loading"
      :count="6"
      type="card"
    />

    <!-- Empty State -->
    <StateEmpty
      v-else-if="teamStore.members.length === 0"
      title="Data Anggota Kosong"
      description="Belum ada data anggota tim yang tersedia dari server API."
      action-text="Muat Ulang"
      @action="fetchTeam(true)"
    />

    <!-- Grid ProfileCard 6 Anggota -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <MemberCard
        v-for="member in teamStore.members"
        :key="member.id"
        :member="member"
      />
    </div>

  </div>
</template>
