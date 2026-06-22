<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { BookOpen, Loader2, ChevronRight, CheckCircle2 } from 'lucide-vue-next'

const router    = useRouter()
const authStore = useAuthStore()

const mode    = ref('login')
const loading = ref(false)
const error   = ref('')

const form = reactive({ name: '', email: '', password: '' })

async function submit() {
  error.value   = ''
  loading.value = true
  try {
    if (mode.value === 'login') {
      await authStore.login({ email: form.email, password: form.password })
    } else {
      await authStore.register({ name: form.name, email: form.email, password: form.password })
    }
    router.push('/dashboard')
  } catch (e) {
    error.value = e.response?.data?.message || 'Invalid credentials. Please try again.'
  } finally {
    loading.value = false
  }
}

const features = [
  'Practice with real LFCA-style questions',
  'Track progress across 7 domains',
  'Exam simulation with timer',
  'Instant feedback and explanations',
]
</script>

<template>
  <div class="min-h-screen bg-hub-bg flex">

    <!-- Left side: Branding panel -->
    <div class="hidden lg:flex flex-col justify-between w-5/12 bg-hub-green p-12">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
          <BookOpen :size="18" class="text-white" />
        </div>
        <span class="text-white font-semibold text-xl">LinuxHub</span>
      </div>

      <div class="space-y-8">
        <div>
          <h1 class="text-white text-3xl font-bold leading-tight">
            Prepare for the<br />LFCA Certification
          </h1>
          <p class="text-green-100 mt-3 text-sm leading-relaxed">
            Practice with hundreds of questions, track your weak domains,
            and simulate the real exam experience.
          </p>
        </div>

        <ul class="space-y-3">
          <li v-for="f in features" :key="f" class="flex items-center gap-3 text-sm text-white">
            <CheckCircle2 :size="16" class="text-green-200 shrink-0" />
            {{ f }}
          </li>
        </ul>
      </div>

      <p class="text-green-200 text-xs">Linux Foundation Certified IT Associate</p>
    </div>

    <!-- Right side: Form -->
    <div class="flex flex-1 flex-col items-center justify-center px-6 py-12">
      <!-- Mobile logo -->
      <div class="lg:hidden flex items-center gap-2 mb-10">
        <div class="w-8 h-8 bg-hub-green rounded-lg flex items-center justify-center">
          <BookOpen :size="16" class="text-white" />
        </div>
        <span class="font-semibold text-lg text-hub-text">Linux<span class="text-hub-green">Hub</span></span>
      </div>

      <div class="w-full max-w-sm animate-fade-up">
        <div class="mb-8">
          <h2 class="text-2xl font-bold text-hub-text">
            {{ mode === 'login' ? 'Welcome back' : 'Create account' }}
          </h2>
          <p class="text-hub-text-muted text-sm mt-1">
            {{ mode === 'login' ? 'Sign in to continue practicing' : 'Start your LFCA prep today' }}
          </p>
        </div>

        <form @submit.prevent="submit" class="space-y-4">
          <Transition name="page">
            <div v-if="mode === 'register'">
              <label class="block text-sm font-medium text-hub-text mb-1.5">Full Name</label>
              <input
                v-model="form.name"
                type="text"
                placeholder="John Doe"
                required
                class="w-full border border-hub-border rounded-lg px-3.5 py-2.5 text-sm text-hub-text placeholder-hub-text-dim bg-hub-surface
                       focus:outline-none focus:border-hub-green focus:ring-2 focus:ring-hub-green-ring transition-colors"
              />
            </div>
          </Transition>

          <div>
            <label class="block text-sm font-medium text-hub-text mb-1.5">Email address</label>
            <input
              v-model="form.email"
              type="email"
              placeholder="you@example.com"
              required
              class="w-full border border-hub-border rounded-lg px-3.5 py-2.5 text-sm text-hub-text placeholder-hub-text-dim bg-hub-surface
                     focus:outline-none focus:border-hub-green focus:ring-2 focus:ring-hub-green-ring transition-colors"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-hub-text mb-1.5">Password</label>
            <input
              v-model="form.password"
              type="password"
              placeholder="At least 6 characters"
              required
              minlength="6"
              class="w-full border border-hub-border rounded-lg px-3.5 py-2.5 text-sm text-hub-text placeholder-hub-text-dim bg-hub-surface
                     focus:outline-none focus:border-hub-green focus:ring-2 focus:ring-hub-green-ring transition-colors"
            />
          </div>

          <Transition name="page">
            <div v-if="error" class="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              <span class="text-hub-red text-sm">{{ error }}</span>
            </div>
          </Transition>

          <button
            type="submit"
            :disabled="loading"
            class="w-full flex items-center justify-center gap-2 bg-hub-green hover:bg-green-700 text-white
                   py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="loading" :size="15" class="animate-spin" />
            {{ mode === 'login' ? 'Sign In' : 'Create Account' }}
            <ChevronRight v-if="!loading" :size="15" />
          </button>
        </form>

        <p class="text-center text-sm text-hub-text-muted mt-6">
          {{ mode === 'login' ? "Don't have an account?" : 'Already have an account?' }}
          <button
            @click="mode = mode === 'login' ? 'register' : 'login'; error = ''"
            class="text-hub-green font-medium hover:underline ml-1"
          >
            {{ mode === 'login' ? 'Sign up' : 'Sign in' }}
          </button>
        </p>
      </div>
    </div>
  </div>
</template>
