<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { practice as practiceApi } from '@/api/client'
import { Play, Loader2, Clock, Zap, Calendar, Hash } from 'lucide-vue-next'

const router   = useRouter()
const sessions = ref([])
const loading  = ref(true)

onMounted(async () => {
  try {
    const { data } = await practiceApi.history()
    sessions.value = data.sessions
  } catch {}
  loading.value = false
})

const scoreBadge = (s) => {
  if (s >= 80) return 'bg-hub-green-dim text-hub-green'
  if (s >= 50) return 'bg-yellow-50 text-hub-yellow'
  return 'bg-hub-bg text-hub-text-muted'
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-8">

    <div class="flex items-center justify-between mb-8 animate-fade-up">
      <div>
        <h1 class="text-2xl font-bold text-hub-text">Session History</h1>
        <p class="text-hub-text-muted text-sm mt-1">All your completed practice and exam sessions</p>
      </div>
      <button
        @click="router.push('/setup')"
        class="flex items-center gap-2 bg-hub-green hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
      >
        <Play :size="13" />
        New Session
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-48">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <div v-else-if="!sessions.length"
         class="bg-hub-card border border-hub-border rounded-2xl p-16 text-center animate-fade-in">
      <div class="w-14 h-14 bg-hub-green-dim rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Hash :size="24" class="text-hub-green" />
      </div>
      <h3 class="font-semibold text-hub-text">No sessions yet</h3>
      <p class="text-hub-text-muted text-sm mt-1 mb-5">Your completed sessions will appear here.</p>
      <button
        @click="router.push('/setup')"
        class="inline-flex items-center gap-2 bg-hub-green text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors"
      >
        Start Practicing
      </button>
    </div>

    <div v-else class="bg-hub-card border border-hub-border rounded-2xl overflow-hidden animate-fade-up" style="animation-delay:60ms">
      <!-- Table header -->
      <div class="grid grid-cols-4 px-6 py-3 border-b border-hub-border bg-hub-bg">
        <span class="text-xs font-semibold text-hub-text-muted uppercase tracking-wide flex items-center gap-1.5">
          <Calendar :size="12" /> Date
        </span>
        <span class="text-xs font-semibold text-hub-text-muted uppercase tracking-wide">Mode</span>
        <span class="text-xs font-semibold text-hub-text-muted uppercase tracking-wide flex items-center gap-1.5">
          <Hash :size="12" /> Session ID
        </span>
        <span class="text-xs font-semibold text-hub-text-muted uppercase tracking-wide text-right">Score</span>
      </div>

      <!-- Rows -->
      <div class="divide-y divide-hub-border stagger">
        <div
          v-for="s in sessions"
          :key="s.session_id"
          class="grid grid-cols-4 px-6 py-4 items-center hover:bg-hub-bg/60 transition-colors"
        >
          <span class="text-sm text-hub-text font-medium">{{ s.date }}</span>

          <div class="flex items-center gap-2">
            <div
              class="w-6 h-6 rounded-lg flex items-center justify-center"
              :class="s.mode === 'exam' ? 'bg-yellow-50' : 'bg-hub-green-dim'"
            >
              <Clock v-if="s.mode === 'exam'" :size="11" class="text-hub-yellow" />
              <Zap   v-else                   :size="11" class="text-hub-green" />
            </div>
            <span class="text-sm capitalize text-hub-text-muted">{{ s.mode }}</span>
          </div>

          <span class="text-xs text-hub-text-dim font-mono truncate pr-4">
            {{ s.session_id.slice(0, 18) }}…
          </span>

          <div class="flex justify-end">
            <span class="font-mono text-sm font-bold px-2.5 py-1 rounded-full" :class="scoreBadge(s.score)">
              {{ s.score }}%
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
