<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { quizzes as quizApi } from '@/api/client'
import { Clock, ChevronRight, Loader2, AlertTriangle } from 'lucide-vue-next'

const route  = useRoute()
const router = useRouter()

const quizId    = computed(() => parseInt(route.params.id))
const loading   = ref(true)
const starting  = ref(false)
const submitting = ref(false)
const error     = ref('')

const attemptId   = ref(null)
const questions   = ref([])
const duration    = ref(0)
const currentIdx  = ref(0)
const answers     = ref({})
const finished    = ref(false)
const results     = ref(null)

// Timer
const secondsLeft = ref(0)
let timerInterval = null

const timeLabel = computed(() => {
  const m = Math.floor(secondsLeft.value / 60)
  const s = secondsLeft.value % 60
  return `${m}:${s.toString().padStart(2, '0')}`
})
const timerUrgent = computed(() => secondsLeft.value <= 60)

function startTimer() {
  secondsLeft.value = duration.value * 60
  timerInterval = setInterval(() => {
    secondsLeft.value--
    if (secondsLeft.value <= 0) {
      clearInterval(timerInterval)
      finishQuiz()
    }
  }, 1000)
}

onUnmounted(() => clearInterval(timerInterval))

const currentQ = computed(() => questions.value[currentIdx.value])
const progress  = computed(() => questions.value.length
  ? Math.round((Object.keys(answers.value).length / questions.value.length) * 100)
  : 0)

onMounted(async () => {
  try {
    const { data } = await quizApi.start(quizId.value)
    attemptId.value = data.attempt_id
    questions.value = data.questions.sort((a, b) => a.order - b.order)
    duration.value  = data.duration_minutes
    startTimer()
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not start quiz.'
  }
  loading.value = false
})

async function selectAnswer(optionText) {
  if (submitting.value || finished.value) return
  const qId = currentQ.value.id
  answers.value[qId] = optionText
  submitting.value = true
  try {
    await quizApi.answer(attemptId.value, { question_id: qId, selected_answer: optionText })
  } catch {}
  submitting.value = false
}

async function next() {
  if (currentIdx.value < questions.value.length - 1) {
    currentIdx.value++
  } else {
    await finishQuiz()
  }
}

async function finishQuiz() {
  clearInterval(timerInterval)
  if (finished.value) return
  finished.value = true
  try {
    const { data } = await quizApi.finish(attemptId.value)
    results.value = data
  } catch {
    error.value = 'Failed to submit quiz.'
  }
}
</script>

<template>
  <div class="max-w-3xl mx-auto px-4 py-8">

    <div v-if="loading" class="flex items-center justify-center h-64">
      <Loader2 :size="32" class="animate-spin text-hub-text-dim" />
    </div>

    <div v-else-if="error" class="bg-hub-red-dim border border-red-200 rounded-2xl p-8 text-center">
      <AlertTriangle :size="32" class="text-hub-red mx-auto mb-3" />
      <p class="font-semibold text-hub-text">{{ error }}</p>
      <button @click="router.push('/quizzes')" class="mt-4 text-sm text-hub-green hover:underline">
        Back to My Quizzes
      </button>
    </div>

    <!-- Results screen -->
    <div v-else-if="finished && results" class="animate-fade-up">
      <div class="bg-hub-card border border-hub-border rounded-2xl p-8 text-center">
        <div class="w-32 h-32 mx-auto mb-6 relative">
          <svg class="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" fill="none" stroke="#e2e8f0" stroke-width="8" />
            <circle
              cx="50" cy="50" r="44" fill="none"
              :stroke="results.percentage >= 80 ? '#16a34a' : results.percentage >= 50 ? '#d97706' : '#dc2626'"
              stroke-width="8"
              stroke-linecap="round"
              :stroke-dasharray="`${(results.percentage / 100) * 276.46} 276.46`"
              style="transition: stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)"
            />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span class="font-mono font-bold text-2xl text-hub-text">{{ results.percentage }}</span>
            <span class="text-hub-text-muted text-xs">%</span>
          </div>
        </div>

        <h2 class="text-xl font-bold text-hub-text mb-1">Quiz Complete</h2>
        <p class="text-hub-text-muted text-sm">
          You answered {{ results.score }} of {{ results.total_questions }} questions correctly.
        </p>

        <!-- Domain breakdown -->
        <div v-if="Object.keys(results.domain_breakdown || {}).length" class="mt-6 text-left space-y-3">
          <h3 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide">Domain Breakdown</h3>
          <div v-for="(pct, domain) in results.domain_breakdown" :key="domain" class="space-y-1">
            <div class="flex items-center justify-between text-sm">
              <span class="text-hub-text">{{ domain }}</span>
              <span class="font-mono font-medium"
                    :class="pct >= 80 ? 'text-hub-green' : pct >= 50 ? 'text-hub-yellow' : 'text-hub-red'">
                {{ pct }}%
              </span>
            </div>
            <div class="h-2 bg-hub-bg rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-700"
                :class="pct >= 80 ? 'bg-hub-green' : pct >= 50 ? 'bg-hub-yellow' : 'bg-hub-red'"
                :style="`width: ${pct}%`"
              />
            </div>
          </div>
        </div>

        <button
          @click="router.push('/quizzes')"
          class="mt-8 bg-hub-green text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors"
        >
          Back to My Quizzes
        </button>
      </div>
    </div>

    <!-- Quiz taking -->
    <div v-else-if="questions.length" class="space-y-4">
      <!-- Header bar -->
      <div class="flex items-center justify-between animate-fade-up">
        <span class="text-sm text-hub-text-muted">
          Question {{ currentIdx + 1 }} of {{ questions.length }}
        </span>
        <div
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-mono font-semibold"
          :class="timerUrgent ? 'bg-red-50 text-hub-red' : 'bg-hub-bg text-hub-text'"
        >
          <Clock :size="14" />
          {{ timeLabel }}
        </div>
      </div>

      <!-- Progress -->
      <div class="h-1.5 bg-hub-bg rounded-full overflow-hidden">
        <div
          class="h-full bg-hub-green rounded-full transition-all duration-500"
          :style="`width: ${progress}%`"
        />
      </div>

      <!-- Question card -->
      <div v-if="currentQ" class="bg-hub-card border border-hub-border rounded-2xl p-6 animate-fade-up">
        <p class="font-semibold text-hub-text text-lg leading-relaxed mb-6">{{ currentQ.text }}</p>

        <div class="space-y-2.5">
          <button
            v-for="opt in currentQ.options"
            :key="opt.id"
            @click="selectAnswer(opt.text)"
            :disabled="submitting"
            class="w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all"
            :class="answers[currentQ.id] === opt.text
              ? 'border-hub-green bg-hub-green-dim text-hub-green'
              : 'border-hub-border bg-hub-bg hover:border-hub-border-hi text-hub-text'"
          >
            {{ opt.text }}
          </button>
        </div>

        <div class="mt-6 flex justify-end">
          <button
            @click="next"
            :disabled="!answers[currentQ.id] || submitting"
            class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
            :class="answers[currentQ.id]
              ? 'bg-hub-green text-white hover:bg-green-700'
              : 'bg-hub-bg text-hub-text-dim cursor-not-allowed'"
          >
            {{ currentIdx < questions.length - 1 ? 'Next' : 'Finish Quiz' }}
            <ChevronRight :size="14" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
