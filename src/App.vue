<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { initTheme } from '@/utils/theme'

const route = useRoute()
const isStandalone = computed(() => Boolean(route.meta?.standalone))

onMounted(() => {
  initTheme()
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-200">
    <!-- Fixed Navbar (h-16) hanya untuk halaman publik -->
    <AppNavbar v-if="!isStandalone" />

    <!-- Offset fixed navbar pada halaman publik -->
    <div class="flex-grow flex flex-col" :class="{ 'pt-16': !isStandalone }">
      <!-- Sticky Breadcrumb hanya untuk halaman publik -->
      <AppBreadcrumb v-if="!isStandalone" />

      <main class="flex-grow">
        <router-view />
      </main>
    </div>

    <!-- Footer hanya untuk halaman publik -->
    <AppFooter v-if="!isStandalone" />
  </div>
</template>
