<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { quizzes as quizApi } from '@/api/client'
import { ClipboardList, Clock, CheckCircle, Lock, ChevronRight, Loader2, CalendarDays } from 'lucide-vue-next'

const router = useRouter()
const items  = ref([])
const loading = ref(true)
const error   = ref('')

onMounted(async () => {
  try {
    const { data } = await quizApi.my()
    items.value = data.data
  } catch {
    error.value = 'Failed to load quizzes.'
  }
  loading.value = false
})

const pending   = computed(() => items.value.filter(q => q.can_attempt))
const completed = computed(() => items.value.filter(q => !q.can_attempt))

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 py-8">
    <div class="mb-8 animate-fade-up">
      <h1 class="text-2xl font-bold text-hub-text">My Quizzes</h1>
      <p class="text-hub-text-muted text-sm mt-1">Quizzes you have been assigned. Each can only be attempted once.</p>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-48">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <div v-else-if="error" class="text-hub-red text-sm bg-hub-red-dim rounded-xl px-4 py-3">{{ error }}</div>

    <div v-else-if="!items.length" class="bg-hub-card border border-hub-border rounded-2xl p-12 text-center">
      <div class="w-14 h-14 bg-hub-green-dim rounded-2xl flex items-center justify-center mx-auto mb-4">
        <ClipboardList :size="24" class="text-hub-green" />
      </div>
      <h3 class="font-semibold text-hub-text">No quizzes assigned yet</h3>
      <p class="text-hub-text-muted text-sm mt-1">You'll be notified by email when a quiz is assigned to you.</p>
    </div>

    <div v-else class="space-y-6">
      <!-- Pending -->
      <div v-if="pending.length">
        <h2 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide mb-3">Available</h2>
        <div class="space-y-3">
          <div
            v-for="quiz in pending" :key="quiz.id"
            class="bg-hub-card border border-hub-border rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-hub-green transition-colors animate-fade-up"
          >
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <span class="inline-block px-2 py-0.5 rounded-full bg-hub-green-dim text-hub-green text-xs font-medium">
                  {{ quiz.certification }}
                </span>
              </div>
              <p class="font-semibold text-hub-text truncate">{{ quiz.title }}</p>
              <p v-if="quiz.description" class="text-hub-text-muted text-sm truncate mt-0.5">{{ quiz.description }}</p>
              <div class="flex items-center gap-4 mt-2">
                <span class="flex items-center gap-1 text-xs text-hub-text-muted">
                  <ClipboardList :size="12" /> {{ quiz.question_count }} questions
                </span>
                <span class="flex items-center gap-1 text-xs text-hub-text-muted">
                  <Clock :size="12" /> {{ quiz.duration_minutes }} min
                </span>
                <span v-if="quiz.expires_at" class="flex items-center gap-1 text-xs text-hub-text-muted">
                  <CalendarDays :size="12" /> Due {{ fmtDate(quiz.expires_at) }}
                </span>
              </div>
            </div>
            <button
              @click="router.push(`/quiz/${quiz.id}`)"
              class="flex items-center gap-1.5 bg-hub-green text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors shrink-0"
            >
              Start <ChevronRight :size="14" />
            </button>
          </div>
        </div>
      </div>

      <!-- Completed -->
      <div v-if="completed.length">
        <h2 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide mb-3">Completed</h2>
        <div class="space-y-3">
          <div
            v-for="quiz in completed" :key="quiz.id"
            class="bg-hub-card border border-hub-border rounded-2xl p-5 flex items-center justify-between gap-4 opacity-75"
          >
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-hub-text truncate">{{ quiz.title }}</p>
              <div class="flex items-center gap-4 mt-2">
                <span class="flex items-center gap-1 text-xs text-hub-text-muted">
                  <CheckCircle :size="12" class="text-hub-green" /> Completed
                </span>
                <span v-if="quiz.attempt" class="font-mono text-sm font-semibold"
                      :class="quiz.attempt.percentage >= 80 ? 'text-hub-green' : quiz.attempt.percentage >= 50 ? 'text-hub-yellow' : 'text-hub-red'">
                  {{ quiz.attempt.percentage }}%
                </span>
              </div>
            </div>
            <Lock :size="16" class="text-hub-text-dim shrink-0" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
