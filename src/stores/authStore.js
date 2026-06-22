import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { auth } from '@/api/client'

export const useAuthStore = defineStore('auth', () => {
  const user  = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const token = ref(localStorage.getItem('token') || null)

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin    = computed(() => !!user.value?.is_admin)

  async function login(credentials) {
    const { data } = await auth.login(credentials)
    setSession(data)
    return data
  }

  async function register(payload) {
    const { data } = await auth.register(payload)
    setSession(data)
    return data
  }

  async function logout() {
    try { await auth.logout() } catch {}
    clearSession()
  }

  function setSession(data) {
    token.value = data.token
    user.value  = data.user
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  function clearSession() {
    token.value = null
    user.value  = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { user, token, isLoggedIn, isAdmin, login, register, logout }
})
