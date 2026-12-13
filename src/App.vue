<script setup>
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-200">
    <!-- Fixed Navbar (h-16) -->
    <AppNavbar />

    <!-- Offset fixed navbar: pt-16 -->
    <div class="pt-16 flex-grow flex flex-col">
      <!-- Sticky Breadcrumb -->
      <AppBreadcrumb />

      <main class="flex-grow">
        <router-view />
      </main>
    </div>

    <!-- Footer -->
    <AppFooter />
  </div>
</template>
