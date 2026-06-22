<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { LayoutDashboard, History, LogOut, BookOpen, Menu, X, Shield, ClipboardList } from 'lucide-vue-next'

const router    = useRouter()
const route     = useRoute()
const authStore = useAuthStore()
const menuOpen  = ref(false)

async function logout() {
  await authStore.logout()
  router.push('/auth')
}

const navLinks = computed(() => {
  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/quizzes',   label: 'My Quizzes', icon: ClipboardList },
    { to: '/history',   label: 'History',    icon: History },
  ]
  if (authStore.isAdmin) {
    links.push({ to: '/admin', label: 'Admin', icon: Shield })
  }
  return links
})
</script>

<template>
  <nav class="fixed top-0 left-0 right-0 z-50 bg-hub-surface border-b border-hub-border">
    <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

      <!-- Logo -->
      <RouterLink to="/dashboard" class="flex items-center gap-2.5 text-hub-green font-semibold text-lg">
        <div class="w-8 h-8 bg-hub-green rounded-lg flex items-center justify-center">
          <BookOpen :size="16" class="text-white" />
        </div>
        <span class="text-hub-text">Linux<span class="text-hub-green">Hub</span></span>
      </RouterLink>

      <!-- Desktop nav -->
      <div class="hidden sm:flex items-center gap-1">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          :class="route.path.startsWith(link.to) && link.to !== '/dashboard'
            ? 'bg-hub-green-dim text-hub-green'
            : route.path === link.to
              ? 'bg-hub-green-dim text-hub-green'
              : 'text-hub-text-muted hover:text-hub-text hover:bg-hub-bg'"
        >
          <component :is="link.icon" :size="15" />
          {{ link.label }}
        </RouterLink>

        <div class="w-px h-5 bg-hub-border mx-2" />

        <div class="flex items-center gap-2 px-3 py-2">
          <div class="w-7 h-7 rounded-full bg-hub-green-dim text-hub-green flex items-center justify-center text-xs font-semibold">
            {{ authStore.user?.name?.[0]?.toUpperCase() }}
          </div>
          <span class="text-sm text-hub-text-muted">{{ authStore.user?.name }}</span>
        </div>

        <button
          @click="logout"
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-hub-text-muted hover:text-hub-red hover:bg-red-50 transition-colors"
        >
          <LogOut :size="15" />
          Logout
        </button>
      </div>

      <!-- Mobile menu toggle -->
      <button @click="menuOpen = !menuOpen" class="sm:hidden p-2 rounded-lg text-hub-text-muted hover:bg-hub-bg transition-colors">
        <X v-if="menuOpen" :size="20" />
        <Menu v-else :size="20" />
      </button>
    </div>

    <!-- Mobile menu -->
    <Transition name="page">
      <div v-if="menuOpen" class="sm:hidden border-t border-hub-border bg-hub-surface px-4 py-3 space-y-1">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          @click="menuOpen = false"
          class="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
          :class="route.path === link.to
            ? 'bg-hub-green-dim text-hub-green'
            : 'text-hub-text-muted hover:text-hub-text hover:bg-hub-bg'"
        >
          <component :is="link.icon" :size="15" />
          {{ link.label }}
        </RouterLink>
        <button
          @click="logout"
          class="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-hub-text-muted hover:text-hub-red hover:bg-red-50 transition-colors"
        >
          <LogOut :size="15" />
          Logout
        </button>
      </div>
    </Transition>
  </nav>
</template>
