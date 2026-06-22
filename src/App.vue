<script setup>
import { RouterView, useRoute } from 'vue-router'
import AppNavbar from '@/components/AppNavbar.vue'
import { useAuthStore } from '@/stores/authStore'

const route     = useRoute()
const authStore = useAuthStore()
</script>

<template>
  <div class="min-h-screen bg-hub-bg text-hub-text font-sans">
    <AppNavbar v-if="authStore.isLoggedIn && route.path !== '/auth'" />
    <main :class="authStore.isLoggedIn && route.path !== '/auth' ? 'pt-14' : ''">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>
