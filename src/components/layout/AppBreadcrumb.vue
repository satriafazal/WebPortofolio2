<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useProjectStore } from '@/stores/projects'
import { useTeamStore } from '@/stores/team'

const route = useRoute()
const projectStore = useProjectStore()
const teamStore = useTeamStore()

const isHome = computed(() => route.path === '/')

const breadcrumbs = computed(() => {
  const list = [
    { name: 'Overview', path: '/' }
  ]

  // 1. Rute Halaman Tim (/team)
  if (route.path === '/team') {
    list.push({ name: 'Tim Kami', path: '/team' })
  }

  // 2. Rute Profil Anggota Tim Spesifik (/team/:id)
  else if (route.name === 'MemberDetail') {
    const memberId = Number(route.params.id)
    const member = teamStore.getMemberById(memberId)
    list.push({ name: 'Tim Kami', path: '/team' })
    if (member) {
      list.push({ name: member.name, path: `/team/${member.id}` })
    } else {
      list.push({ name: 'Profil Anggota', path: route.fullPath })
    }
  }

  // 3. Rute Showcase Proyek (/projects)
  else if (route.path === '/projects') {
    if (route.query.member) {
      const memberId = Number(route.query.member)
      const member = teamStore.getMemberById(memberId)
      list.push({ name: 'Tim Kami', path: '/team' })
      if (member) {
        list.push({ name: member.name, path: `/team/${member.id}` })
        list.push({ name: 'Proyek', path: route.fullPath })
      } else if (teamStore.loading) {
        list.push({ name: 'Profil Anggota', path: `/team/${memberId}` })
        list.push({ name: 'Proyek', path: route.fullPath })
      } else {
        list.push({ name: 'Showcase Proyek', path: '/projects' })
      }
    } else {
      list.push({ name: 'Showcase Proyek', path: '/projects' })
    }
  }

  // 4. Rute Detail Proyek (/projects/:id)
  else if (route.name === 'ProjectDetail') {
    const currentId = Number(route.params.id)
    const currentProj = Number(projectStore.currentProject?.id) === currentId
      ? projectStore.currentProject
      : null
    const proj = currentProj || projectStore.projects.find(p => Number(p.id) === currentId)
    const projTitle = proj?.title || 'Detail Proyek'

    const from = route.query.from
    const memberId = route.query.member ? Number(route.query.member) : null

    // A. Alur dari Profil Anggota Tim (Beranda -> Tim -> [Nama Anggota] -> [Judul Proyek])
    if (from === 'team' || from === 'member' || memberId) {
      const targetMemberId = memberId || proj?.leadMemberId
      const member = targetMemberId ? teamStore.getMemberById(targetMemberId) : null
      list.push({ name: 'Tim Kami', path: '/team' })
      if (member) {
        list.push({ name: member.name, path: `/team/${member.id}` })
      } else if (targetMemberId && teamStore.loading) {
        list.push({ name: 'Profil Anggota', path: `/team/${targetMemberId}` })
      }
    }
    // B. Alur langsung dari Beranda (Beranda -> [Judul Proyek])
    else if (from === 'home') {
      // Tidak menambahkan Showcase Proyek karena pengguna langsung mengklik dari Beranda
    }
    // C. Alur dari Showcase Proyek atau Direct URL (Beranda -> Showcase Proyek -> [Judul Proyek])
    else {
      list.push({ name: 'Showcase Proyek', path: '/projects' })
    }

    list.push({ name: projTitle, path: route.fullPath })
  }

  // 5. Rute Kontak (/contact)
  else if (route.path === '/contact') {
    list.push({ name: 'Kontak', path: '/contact' })
  }

  // 6. Rute Login & Admin CRUD (/login, /teamcrud)
  else if (route.path === '/login') {
    list.push({ name: 'Login Panel CRUD', path: '/login' })
  } else if (route.path === '/teamcrud') {
    list.push({ name: 'Kelola Data (CRUD)', path: '/teamcrud' })
  }

  // 7. Rute 404
  else if (route.name === 'NotFound') {
    list.push({ name: '404 Tidak Ditemukan', path: route.fullPath })
  }

  return list
})
</script>

<template>
  <!-- Sticky Breadcrumb Bar: Tepat di Bawah Navbar Fixed (top-16) dengan efek transparan sama seperti Navbar -->
  <div
    v-if="!isHome"
    class="sticky top-16 z-[90] py-3 px-6 select-none bg-transparent backdrop-blur-md transition-colors duration-200"
  >
    <div class="max-w-[1280px] mx-auto">
      <nav class="flex items-center gap-2 text-xs font-sans text-ink-muted overflow-x-auto whitespace-nowrap scrollbar-none" aria-label="Breadcrumb">
        
        <!-- Home Link -->
        <router-link
          to="/"
          class="flex items-center gap-1.5 hover:text-ink dark:hover:text-canvas transition-colors"
          title="Kembali ke Overview"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span>Overview</span>
        </router-link>

        <template v-for="(crumb, idx) in breadcrumbs.slice(1)" :key="idx">
          <!-- Separator chevron / slash -->
          <span class="text-ink-muted/40 select-none">/</span>

          <!-- Last Item (Active Page) -->
          <span
            v-if="idx === breadcrumbs.length - 2"
            class="text-ink dark:text-canvas font-medium truncate max-w-[55vw] sm:max-w-md"
            aria-current="page"
            :title="crumb.name"
          >
            {{ crumb.name }}
          </span>

          <!-- Clickable Journey Segment -->
          <router-link
            v-else
            :to="crumb.path"
            class="shrink-0 hover:text-ink dark:hover:text-canvas transition-colors underline-offset-4 hover:underline"
          >
            {{ crumb.name }}
          </router-link>
        </template>

      </nav>
    </div>
  </div>
</template>
