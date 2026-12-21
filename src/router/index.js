import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '@/views/HomeView.vue'
import TeamView from '@/views/TeamView.vue'
import MemberDetailView from '@/views/MemberDetailView.vue'
import ProjectsView from '@/views/ProjectsView.vue'
import ProjectDetailView from '@/views/ProjectDetailView.vue'
import ContactView from '@/views/ContactView.vue'
import LoginView from '@/views/LoginView.vue'
import TeamCrudView from '@/views/TeamCrudView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { adminAuth } from '@/utils/adminAuth'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { title: 'Beranda — KELOMPOK 2' }
  },
  {
    path: '/team',
    name: 'Team',
    component: TeamView,
    meta: { title: 'Profil Tim — KELOMPOK 2' }
  },
  {
    path: '/team/:id',
    name: 'MemberDetail',
    component: MemberDetailView,
    meta: { title: 'Profil Anggota — KELOMPOK 2' }
  },
  {
    path: '/projects',
    name: 'Projects',
    component: ProjectsView,
    meta: { title: 'Showcase Proyek — KELOMPOK 2' }
  },
  {
    path: '/projects/:id',
    name: 'ProjectDetail',
    component: ProjectDetailView,
    meta: { title: 'Detail Proyek — KELOMPOK 2' }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: ContactView,
    meta: { title: 'Kontak Tim — KELOMPOK 2' }
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { title: 'Login Admin — KELOMPOK 2', standalone: true }
  },
  {
    path: '/teamcrud',
    name: 'TeamCrud',
    component: TeamCrudView,
    meta: { title: 'Kelola Data (CRUD) — KELOMPOK 2', requiresAdmin: true, standalone: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundView,
    meta: { title: 'Halaman Tidak Ditemukan — KELOMPOK 2' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    return { top: 0 }
  }
})

router.beforeEach((to) => {
  if (to.meta?.requiresAdmin && !adminAuth.isAuthenticated()) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'Login' && adminAuth.isAuthenticated()) {
    return { path: '/teamcrud' }
  }
  if (to.meta?.title) {
    document.title = to.meta.title
  }
})

export default router
