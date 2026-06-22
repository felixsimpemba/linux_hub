import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const routes = [
  { path: '/',          redirect: '/dashboard' },
  { path: '/auth',      component: () => import('@/views/AuthView.vue'), meta: { guest: true } },
  { path: '/dashboard', component: () => import('@/views/DashboardView.vue'),  meta: { auth: true } },
  { path: '/setup',     component: () => import('@/views/PracticeSetupView.vue'), meta: { auth: true } },
  { path: '/session',   component: () => import('@/views/PracticeSessionView.vue'), meta: { auth: true } },
  { path: '/results',   component: () => import('@/views/ResultsView.vue'), meta: { auth: true } },
  { path: '/history',   component: () => import('@/views/HistoryView.vue'), meta: { auth: true } },

  // User quiz routes
  { path: '/quizzes',       component: () => import('@/views/MyQuizzesView.vue'), meta: { auth: true } },
  { path: '/quiz/:id',      component: () => import('@/views/QuizAttemptView.vue'), meta: { auth: true } },

  // Admin routes
  { path: '/admin',                  redirect: '/admin/dashboard' },
  { path: '/admin/dashboard',        component: () => import('@/views/admin/AdminDashboardView.vue'), meta: { auth: true, admin: true } },
  { path: '/admin/quizzes',          component: () => import('@/views/admin/AdminQuizzesView.vue'),   meta: { auth: true, admin: true } },
  { path: '/admin/quizzes/create',   component: () => import('@/views/admin/AdminQuizCreateView.vue'), meta: { auth: true, admin: true } },
  { path: '/admin/quizzes/:id',      component: () => import('@/views/admin/AdminQuizDetailView.vue'), meta: { auth: true, admin: true } },
  { path: '/admin/questions',        component: () => import('@/views/admin/AdminQuestionsView.vue'), meta: { auth: true, admin: true } },
  { path: '/admin/users',            component: () => import('@/views/admin/AdminUsersView.vue'),     meta: { auth: true, admin: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const authStore = useAuthStore()
  if (to.meta.auth  && !authStore.isLoggedIn) return '/auth'
  if (to.meta.guest && authStore.isLoggedIn)  return '/dashboard'
  if (to.meta.admin && !authStore.isAdmin)    return '/dashboard'
})

export default router
