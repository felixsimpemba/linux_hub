<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePracticeStore } from '@/stores/practiceStore'
import { practice as practiceApi } from '@/api/client'
import { CheckCircle2, XCircle, ChevronRight, Flag, Loader2, Clock, AlertCircle } from 'lucide-vue-next'

const router        = useRouter()
const practiceStore = usePracticeStore()

const loading    = ref(true)
const submitting = ref(false)
const selected   = ref(null)
const feedback   = ref(null)
const finishing  = ref(false)

const timerSecs  = ref(0)
let   timerInt   = null

const question  = computed(() => practiceStore.questions[practiceStore.currentIndex])
const isLastQ   = computed(() => practiceStore.currentIndex === practiceStore.questions.length - 1)
const answered  = computed(() => feedback.value !== null || !!practiceStore.answers[question.value?.id])
const isExam    = computed(() => practiceStore.config?.mode === 'exam')
const showImmed = computed(() => practiceStore.config?.show_answers_immediately)
const progress  = computed(() => {
  const total = practiceStore.questions.length
  if (!total) return 0
  return Math.round(((practiceStore.currentIndex) / total) * 100)
})

const timerDisplay = computed(() => {
  const m = Math.floor(timerSecs.value / 60).toString().padStart(2, '0')
  const s = (timerSecs.value % 60).toString().padStart(2, '0')
  return `${m}:${s}`
})
const timerUrgent = computed(() => timerSecs.value < 60 && timerSecs.value > 0)

onMounted(async () => {
  if (!practiceStore.sessionId) { router.push('/setup'); return }
  try {
    const { data } = await practiceApi.questions(practiceStore.sessionId)
    practiceStore.setQuestions(data.questions)
  } catch { router.push('/setup'); return }
  loading.value = false

  if (isExam.value && practiceStore.config?.duration_minutes) {
    timerSecs.value = practiceStore.config.duration_minutes * 60
    timerInt = setInterval(() => {
      timerSecs.value--
      if (timerSecs.value <= 0) finishSession()
    }, 1000)
  }
})

onUnmounted(() => { if (timerInt) clearInterval(timerInt) })

// Restore state when navigating questions
watch(() => practiceStore.currentIndex, () => {
  selected.value = null
  feedback.value = null
  const saved = practiceStore.answers[question.value?.id]
  if (saved) {
    selected.value = saved.selected
    if (saved.correct !== undefined) {
      feedback.value = { correct: saved.correct, correctAnswer: saved.correctAnswer, explanation: saved.explanation }
    }
  }
}, { immediate: true })

async function submitAnswer() {
  if (!selected.value || submitting.value || answered.value) return
  submitting.value = true
  try {
    const { data } = await practiceApi.answer(practiceStore.sessionId, {
      question_id:     question.value.id,
      selected_answer: selected.value,
    })
    const result = {
      correct:       data.correct ?? null,
      correctAnswer: data.correct_answer ?? null,
      explanation:   data.explanation ?? null,
    }
    feedback.value = result
    practiceStore.recordAnswer(question.value.id, {
      selected:      selected.value,
      correct:       result.correct,
      correctAnswer: result.correctAnswer,
      explanation:   result.explanation,
    })
  } catch (e) {
    // If exam mode, just store the selected answer without feedback
    practiceStore.recordAnswer(question.value.id, {
      selected: selected.value,
      correct: null, correctAnswer: null, explanation: null,
    })
    feedback.value = { correct: null, correctAnswer: null, explanation: null }
  } finally {
    submitting.value = false
  }
}

function next() {
  if (!isLastQ.value) practiceStore.nextQuestion()
  else finishSession()
}

async function finishSession() {
  if (finishing.value) return
  if (timerInt) clearInterval(timerInt)
  finishing.value = true
  try {
    const { data } = await practiceApi.finish(practiceStore.sessionId)
    practiceStore.setResults(data)
    router.push('/results')
  } catch {
    finishing.value = false
  }
}

const optionLabel = (i) => String.fromCharCode(65 + i)

function optionState(opt) {
  if (!feedback.value || !showImmed.value) {
    return opt === selected.value ? 'selected' : 'default'
  }
  if (opt === feedback.value.correctAnswer) return 'correct'
  if (opt === selected.value && !feedback.value.correct) return 'wrong'
  return 'default'
}
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <div v-if="loading" class="flex items-center justify-center h-56">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <template v-else>
      <!-- Header bar -->
      <div class="flex items-center justify-between mb-6 animate-fade-in">
        <div class="flex items-center gap-2">
          <span class="text-sm font-semibold text-hub-text">
            {{ practiceStore.currentIndex + 1 }}<span class="text-hub-text-muted font-normal"> / {{ practiceStore.questions.length }}</span>
          </span>
          <span class="px-2.5 py-1 bg-hub-green-dim text-hub-green text-xs font-medium rounded-full">
            {{ question?.domain }}
          </span>
        </div>

        <div class="flex items-center gap-3">
          <div
            v-if="isExam"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-mono font-medium border"
            :class="timerUrgent
              ? 'text-hub-red border-red-200 bg-red-50 animate-pulse-dot'
              : 'text-hub-text-muted border-hub-border bg-hub-bg'"
          >
            <Clock :size="13" />
            {{ timerDisplay }}
          </div>

          <button
            @click="finishSession"
            :disabled="finishing"
            class="flex items-center gap-1.5 text-xs text-hub-text-muted border border-hub-border rounded-lg px-3 py-1.5
                   hover:border-hub-border-hi hover:text-hub-text transition-colors"
          >
            <Flag :size="12" />
            End Session
          </button>
        </div>
      </div>

      <!-- Progress bar -->
      <div class="h-1.5 bg-hub-border rounded-full mb-8 overflow-hidden">
        <div
          class="h-full bg-hub-green rounded-full transition-all duration-500"
          :style="`width: ${progress}%`"
        />
      </div>

      <!-- Question card -->
      <Transition name="page" mode="out-in">
        <div :key="practiceStore.currentIndex" class="space-y-5 animate-fade-up">

          <div class="bg-hub-card border border-hub-border rounded-2xl p-6">
            <p class="text-hub-text text-base font-medium leading-relaxed">
              {{ question?.question }}
            </p>
          </div>

          <!-- Options -->
          <div class="space-y-2.5">
            <button
              v-for="(opt, i) in question?.options"
              :key="opt"
              @click="!answered && (selected = opt)"
              :disabled="answered"
              class="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border-2 text-sm text-left transition-all"
              :class="{
                'border-hub-border bg-hub-card hover:border-hub-green hover:bg-hub-green-dim text-hub-text':
                  optionState(opt) === 'default',
                'border-hub-green bg-hub-green-dim text-hub-text':
                  optionState(opt) === 'selected',
                'border-hub-green bg-hub-green-dim text-hub-text animate-pop':
                  optionState(opt) === 'correct',
                'border-red-300 bg-red-50 text-hub-red':
                  optionState(opt) === 'wrong',
              }"
            >
              <span
                class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors"
                :class="{
                  'bg-hub-bg text-hub-text-muted':          optionState(opt) === 'default',
                  'bg-hub-green text-white':                 optionState(opt) === 'selected',
                  'bg-hub-green text-white':                 optionState(opt) === 'correct',
                  'bg-hub-red text-white':                   optionState(opt) === 'wrong',
                }"
              >
                {{ optionLabel(i) }}
              </span>

              <span class="flex-1">{{ opt }}</span>

              <CheckCircle2 v-if="optionState(opt) === 'correct'" :size="16" class="text-hub-green shrink-0" />
              <XCircle      v-if="optionState(opt) === 'wrong'"   :size="16" class="text-hub-red shrink-0" />
            </button>
          </div>

          <!-- Feedback box (practice + immediate) -->
          <Transition name="page">
            <div
              v-if="feedback && showImmed && feedback.correct !== null"
              class="rounded-xl border p-4 animate-fade-up"
              :class="feedback.correct
                ? 'bg-hub-green-dim border-hub-green-ring'
                : 'bg-red-50 border-red-200'"
            >
              <div class="flex items-center gap-2 mb-1">
                <CheckCircle2 v-if="feedback.correct" :size="15" class="text-hub-green" />
                <AlertCircle  v-else                  :size="15" class="text-hub-red" />
                <p class="text-sm font-semibold" :class="feedback.correct ? 'text-hub-green' : 'text-hub-red'">
                  {{ feedback.correct ? 'Correct!' : 'Not quite — correct answer: ' + feedback.correctAnswer }}
                </p>
              </div>
              <p v-if="feedback.explanation" class="text-sm text-hub-text-muted leading-relaxed mt-1">
                {{ feedback.explanation }}
              </p>
            </div>
          </Transition>

          <!-- Action buttons -->
          <div class="flex gap-3 pt-1">
            <button
              v-if="!answered"
              @click="submitAnswer"
              :disabled="!selected || submitting"
              class="flex items-center gap-2 bg-hub-green hover:bg-green-700 text-white px-6 py-2.5 rounded-xl
                     text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Loader2 v-if="submitting" :size="14" class="animate-spin" />
              Submit Answer
            </button>

            <button
              v-if="answered"
              @click="next"
              :disabled="finishing"
              class="flex items-center gap-2 bg-hub-green hover:bg-green-700 text-white px-6 py-2.5 rounded-xl
                     text-sm font-semibold transition-colors"
            >
              <Loader2 v-if="finishing" :size="14" class="animate-spin" />
              <span v-else>{{ isLastQ ? 'View Results' : 'Next Question' }}</span>
              <ChevronRight v-if="!finishing" :size="14" />
            </button>
          </div>
        </div>
      </Transition>
    </template>
  </div>
</template>
