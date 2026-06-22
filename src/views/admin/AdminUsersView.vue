<script setup>
import { ref, onMounted } from 'vue'
import { admin as adminApi } from '@/api/client'
import { useAuthStore } from '@/stores/authStore'
import { Shield, ShieldOff, Loader2, Users } from 'lucide-vue-next'

const authStore = useAuthStore()
const users   = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const { data } = await adminApi.users()
    users.value = data.data
  } catch {}
  loading.value = false
})

async function toggle(user) {
  const { data } = await adminApi.toggleAdmin(user.id)
  user.is_admin = data.is_admin
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 py-8">
    <div class="mb-8 animate-fade-up">
      <h1 class="text-2xl font-bold text-hub-text">Users</h1>
      <p class="text-hub-text-muted text-sm mt-1">Manage user accounts and admin privileges.</p>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-48">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <div v-else-if="!users.length" class="bg-hub-card border border-hub-border rounded-2xl p-12 text-center">
      <Users :size="28" class="text-hub-text-dim mx-auto mb-3" />
      <p class="text-hub-text-muted">No users found.</p>
    </div>

    <div v-else class="bg-hub-card border border-hub-border rounded-2xl overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-hub-border bg-hub-bg">
            <th class="text-left px-5 py-3.5 text-hub-text-muted font-medium">User</th>
            <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium hidden sm:table-cell">Joined</th>
            <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium">Role</th>
            <th class="px-4 py-3.5 w-14" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id" class="border-b border-hub-border last:border-0">
            <td class="px-5 py-4">
              <p class="font-medium text-hub-text">{{ user.name }}</p>
              <p class="text-xs text-hub-text-muted">{{ user.email }}</p>
            </td>
            <td class="px-4 py-4 text-hub-text-muted text-xs hidden sm:table-cell">
              {{ new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }}
            </td>
            <td class="px-4 py-4">
              <span
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
                :class="user.is_admin ? 'bg-hub-green-dim text-hub-green' : 'bg-hub-bg text-hub-text-muted'"
              >
                <Shield :size="11" />
                {{ user.is_admin ? 'Admin' : 'User' }}
              </span>
            </td>
            <td class="px-4 py-4">
              <button
                v-if="user.id !== authStore.user?.id"
                @click="toggle(user)"
                class="p-1.5 rounded-lg transition-colors"
                :class="user.is_admin
                  ? 'text-hub-text-muted hover:text-hub-red hover:bg-red-50'
                  : 'text-hub-text-muted hover:text-hub-green hover:bg-hub-green-dim'"
                :title="user.is_admin ? 'Revoke admin' : 'Grant admin'"
              >
                <ShieldOff v-if="user.is_admin" :size="15" />
                <Shield v-else :size="15" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
