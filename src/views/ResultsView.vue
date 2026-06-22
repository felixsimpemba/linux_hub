<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePracticeStore } from '@/stores/practiceStore'
import { CheckCircle2, XCircle, RotateCcw, LayoutDashboard, Trophy } from 'lucide-vue-next'

const router        = useRouter()
const practiceStore = usePracticeStore()
const animRing      = ref(false)

if (!practiceStore.results) router.push('/dashboard')

onMounted(() => setTimeout(() => { animRing.value = true }, 100))

const results = computed(() => practiceStore.results)
const pct     = computed(() => results.value?.percentage ?? 0)
const domains = computed(() => Object.entries(results.value?.domain_breakdown ?? {}))

const grade = computed(() => {
  if (pct.value >= 80) return { label: 'Excellent Work!',    sub: 'You\'re well prepared for the LFCA exam.',  color: 'text-hub-green', bg: 'bg-hub-green-dim border-hub-green-ring' }
  if (pct.value >= 65) return { label: 'Good Progress',      sub: 'A few more sessions and you\'ll be ready.', color: 'text-hub-yellow', bg: 'bg-yellow-50 border-yellow-200' }
  return                      { label: 'Keep Practicing',    sub: 'Focus on your weak domains to improve.',    color: 'text-hub-text-muted', bg: 'bg-hub-bg border-hub-border' }
})

const R    = 52
const C    = 2 * Math.PI * R
const dash = computed(() => animRing.value ? `${(pct.value / 100) * C} ${C}` : `0 ${C}`)

const ringColor = computed(() => pct.value >= 80 ? '#16a34a' : pct.value >= 65 ? '#d97706' : '#94a3b8')

const barColor = (p) => p >= 80 ? 'bg-hub-green' : p >= 50 ? 'bg-hub-yellow' : 'bg-hub-text-dim'

function restart() { practiceStore.reset(); router.push('/setup') }
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <div class="space-y-6">

      <!-- Score hero -->
      <div class="bg-hub-card border border-hub-border rounded-2xl p-8 flex flex-col sm:flex-row items-center gap-8 animate-fade-up">
        <!-- Ring -->
        <div class="relative w-36 h-36 shrink-0">
          <svg class="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" :r="R" fill="none" stroke="#e2e8f0" stroke-width="9" />
            <circle
              cx="60" cy="60" :r="R" fill="none"
              :stroke="ringColor"
              stroke-width="9"
              stroke-linecap="round"
              :stroke-dasharray="dash"
              style="transition: stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)"
            />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span class="font-mono font-bold text-3xl text-hub-text">{{ pct }}</span>
            <span class="text-hub-text-muted text-sm font-mono">%</span>
          </div>
        </div>

        <!-- Grade text -->
        <div>
          <div class="flex items-center gap-2 mb-1">
            <Trophy :size="18" :class="grade.color" />
            <h1 class="text-xl font-bold text-hub-text">{{ grade.label }}</h1>
          </div>
          <p class="text-hub-text-muted text-sm">{{ grade.sub }}</p>
          <div class="mt-4 flex items-center gap-4">
            <div class="text-center">
              <p class="font-mono font-bold text-xl text-hub-green">{{ results?.score }}</p>
              <p class="text-xs text-hub-text-muted">Correct</p>
            </div>
            <div class="w-px h-8 bg-hub-border" />
            <div class="text-center">
              <p class="font-mono font-bold text-xl text-hub-text">{{ results?.total_questions }}</p>
              <p class="text-xs text-hub-text-muted">Total</p>
            </div>
            <div class="w-px h-8 bg-hub-border" />
            <div class="text-center">
              <p class="font-mono font-bold text-xl" :class="grade.color">{{ pct }}%</p>
              <p class="text-xs text-hub-text-muted">Score</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Domain breakdown -->
      <div v-if="domains.length" class="bg-hub-card border border-hub-border rounded-2xl p-6 animate-fade-up" style="animation-delay:100ms">
        <h2 class="font-semibold text-hub-text mb-5">Domain Breakdown</h2>
        <div class="space-y-4 stagger">
          <div v-for="([name, dp]) in domains" :key="name" class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-sm text-hub-text">{{ name }}</span>
              <span class="font-mono text-sm font-medium"
                    :class="dp >= 80 ? 'text-hub-green' : dp >= 50 ? 'text-hub-yellow' : 'text-hub-text-muted'">
                {{ dp }}%
              </span>
            </div>
            <div class="h-2 bg-hub-bg rounded-full overflow-hidden">
              <div class="h-full rounded-full" :class="barColor(dp)" :style="`width: ${dp}%`" />
            </div>
          </div>
        </div>
      </div>

      <!-- Answer review -->
      <div v-if="Object.keys(practiceStore.answers).length && practiceStore.config?.show_answers_immediately"
           class="animate-fade-up" style="animation-delay:180ms">
        <h2 class="font-semibold text-hub-text mb-4">Question Review</h2>
        <div class="space-y-3 stagger">
          <div
            v-for="q in practiceStore.questions"
            :key="q.id"
            class="bg-hub-card border rounded-xl px-4 py-3.5 transition-colors"
            :class="practiceStore.answers[q.id]?.correct === false ? 'border-red-200' : 'border-hub-border'"
          >
            <div class="flex items-start gap-3">
              <CheckCircle2 v-if="practiceStore.answers[q.id]?.correct" :size="15" class="text-hub-green mt-0.5 shrink-0" />
              <XCircle      v-else                                       :size="15" class="text-hub-red mt-0.5 shrink-0" />
              <div class="flex-1 min-w-0">
                <p class="text-sm text-hub-text">{{ q.question }}</p>
                <div v-if="practiceStore.answers[q.id]?.correct === false" class="mt-2 space-y-0.5">
                  <p class="text-xs text-hub-text-muted">
                    Your answer: <span class="text-hub-red font-medium">{{ practiceStore.answers[q.id]?.selected }}</span>
                  </p>
                  <p class="text-xs text-hub-text-muted">
                    Correct: <span class="text-hub-green font-medium">{{ practiceStore.answers[q.id]?.correctAnswer }}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- CTA buttons -->
      <div class="flex flex-wrap gap-3 animate-fade-up" style="animation-delay:260ms">
        <button
          @click="restart"
          class="flex items-center gap-2 bg-hub-green hover:bg-green-700 text-white px-5 py-2.5 rounded-xl
                 text-sm font-semibold transition-colors active:scale-[0.98]"
        >
          <RotateCcw :size="14" />
          Practice Again
        </button>
        <button
          @click="router.push('/dashboard')"
          class="flex items-center gap-2 border border-hub-border text-hub-text-muted hover:text-hub-text
                 hover:border-hub-border-hi px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          <LayoutDashboard :size="14" />
          Back to Dashboard
        </button>
      </div>
    </div>
  </div>
</template>
