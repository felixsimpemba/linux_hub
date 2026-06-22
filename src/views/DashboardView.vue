<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { user as userApi, certifications as certApi, quizzes as quizApi } from '@/api/client'
import { Play, TrendingUp, Award, Target, ChevronRight, Loader2, ClipboardList } from 'lucide-vue-next'

const router    = useRouter()
const authStore = useAuthStore()

const progress      = ref(null)
const pendingQuizzes = ref([])
const loading       = ref(true)

onMounted(async () => {
  try {
    const certsRes = await certApi.list()
    const lfca = certsRes.data.data.find(c => c.name === 'LFCA')
    if (lfca) { try { await certApi.select(lfca.id) } catch {} }
    const [progressRes, quizzesRes] = await Promise.all([
      userApi.progress(),
      quizApi.my(),
    ])
    progress.value       = progressRes.data
    pendingQuizzes.value = quizzesRes.data.data.filter(q => q.can_attempt)
  } catch {}
  loading.value = false
})

const overall   = computed(() => progress.value?.overall_score ?? 0)
const domains   = computed(() => Object.entries(progress.value?.domains ?? {}))
const topDomain = computed(() => domains.value.length
  ? domains.value.reduce((a, b) => b[1] > a[1] ? b : a)
  : null)

const scoreLabel = computed(() => {
  if (!domains.value.length) return 'No data yet'
  if (overall.value >= 80) return 'Excellent'
  if (overall.value >= 65) return 'Good progress'
  return 'Keep practicing'
})

const barColor = (p) => {
  if (p >= 80) return 'bg-hub-green'
  if (p >= 50) return 'bg-hub-yellow'
  return 'bg-hub-text-dim'
}

const scoreRingColor = computed(() => {
  if (overall.value >= 80) return '#16a34a'
  if (overall.value >= 50) return '#d97706'
  return '#94a3b8'
})

const R = 44
const C = 2 * Math.PI * R
const dash = computed(() => `${(overall.value / 100) * C} ${C}`)
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-8">

    <!-- Page header -->
    <div class="mb-8 animate-fade-up">
      <h1 class="text-2xl font-bold text-hub-text">
        Good day, {{ authStore.user?.name?.split(' ')[0] }}
      </h1>
      <p class="text-hub-text-muted text-sm mt-1">Here's your LFCA practice overview.</p>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-56">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <div v-else class="space-y-6">

      <!-- Stats row -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 stagger">

        <!-- Score ring card -->
        <div class="bg-hub-card border border-hub-border rounded-2xl p-5 flex items-center gap-5">
          <div class="relative w-24 h-24 shrink-0">
            <svg class="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" :r="R" fill="none" stroke="#e2e8f0" stroke-width="8" />
              <circle
                cx="50" cy="50" :r="R" fill="none"
                :stroke="scoreRingColor"
                stroke-width="8"
                stroke-linecap="round"
                :stroke-dasharray="dash"
                style="transition: stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1) 0.2s"
              />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span class="font-mono font-bold text-xl text-hub-text">{{ overall }}</span>
              <span class="text-hub-text-muted text-xs">%</span>
            </div>
          </div>
          <div>
            <p class="text-hub-text-muted text-xs uppercase font-medium tracking-wide">Overall Score</p>
            <p class="text-hub-text font-semibold mt-1">{{ scoreLabel }}</p>
            <div class="flex items-center gap-1 mt-2">
              <TrendingUp :size="13" class="text-hub-green" />
              <span class="text-xs text-hub-text-muted">LFCA Certification</span>
            </div>
          </div>
        </div>

        <!-- Certification -->
        <div class="bg-hub-card border border-hub-border rounded-2xl p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs text-hub-text-muted uppercase font-medium tracking-wide">Certification</span>
            <Award :size="16" class="text-hub-green" />
          </div>
          <p class="text-2xl font-bold text-hub-green font-mono">LFCA</p>
          <p class="text-sm text-hub-text mt-1">Linux Foundation Certified IT Associate</p>
          <span class="inline-block mt-3 px-2.5 py-1 rounded-full bg-hub-green-dim text-hub-green text-xs font-medium">
            Active
          </span>
        </div>

        <!-- Top domain -->
        <div class="bg-hub-card border border-hub-border rounded-2xl p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs text-hub-text-muted uppercase font-medium tracking-wide">Strongest Domain</span>
            <Target :size="16" class="text-hub-text-muted" />
          </div>
          <template v-if="topDomain">
            <p class="font-semibold text-hub-text">{{ topDomain[0] }}</p>
            <p class="font-mono text-2xl font-bold text-hub-green mt-1">{{ topDomain[1] }}<span class="text-sm text-hub-text-muted font-normal">%</span></p>
          </template>
          <p v-else class="text-hub-text-muted text-sm">Complete a session to see data</p>
        </div>
      </div>

      <!-- Quick start -->
      <div class="bg-hub-green rounded-2xl p-6 flex items-center justify-between animate-fade-up" style="animation-delay:150ms">
        <div>
          <h2 class="text-white font-bold text-lg">Start a practice session</h2>
          <p class="text-green-100 text-sm mt-1">Choose your domains, question count, and mode.</p>
        </div>
        <button
          @click="router.push('/setup')"
          class="flex items-center gap-2 bg-white text-hub-green px-5 py-2.5 rounded-xl text-sm font-semibold
                 hover:bg-green-50 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 ml-4"
        >
          <Play :size="14" />
          Practice Now
        </button>
      </div>

      <!-- Pending quizzes widget -->
      <div v-if="pendingQuizzes.length" class="bg-hub-card border border-hub-border rounded-2xl p-5 animate-fade-up" style="animation-delay:175ms">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <ClipboardList :size="16" class="text-hub-green" />
            <h2 class="text-base font-semibold text-hub-text">Quizzes Assigned to You</h2>
          </div>
          <RouterLink to="/quizzes" class="text-xs text-hub-green hover:underline">View all</RouterLink>
        </div>
        <div class="space-y-2.5">
          <div
            v-for="quiz in pendingQuizzes.slice(0, 3)" :key="quiz.id"
            class="flex items-center justify-between p-3 rounded-xl border border-hub-border hover:border-hub-green transition-colors"
          >
            <div>
              <p class="text-sm font-medium text-hub-text">{{ quiz.title }}</p>
              <p class="text-xs text-hub-text-muted mt-0.5">{{ quiz.question_count }} questions · {{ quiz.duration_minutes }} min</p>
            </div>
            <button
              @click="router.push(`/quiz/${quiz.id}`)"
              class="text-xs font-semibold text-hub-green hover:underline shrink-0 ml-3"
            >
              Start <ChevronRight :size="12" class="inline" />
            </button>
          </div>
        </div>
      </div>

      <!-- Domain breakdown -->
      <div v-if="domains.length" class="bg-hub-card border border-hub-border rounded-2xl p-6 animate-fade-up" style="animation-delay:200ms">
        <h2 class="text-base font-semibold text-hub-text mb-5">Domain Breakdown</h2>
        <div class="space-y-4 stagger">
          <div v-for="([name, pct], i) in domains" :key="name" class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-sm text-hub-text">{{ name }}</span>
              <span class="font-mono text-sm font-medium"
                    :class="pct >= 80 ? 'text-hub-green' : pct >= 50 ? 'text-hub-yellow' : 'text-hub-text-muted'">
                {{ pct }}%
              </span>
            </div>
            <div class="h-2 bg-hub-bg rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-700"
                :class="barColor(pct)"
                :style="`width: ${pct}%; transition-delay: ${i * 60}ms`"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else class="bg-hub-card border border-hub-border rounded-2xl p-12 text-center animate-fade-in" style="animation-delay:200ms">
        <div class="w-14 h-14 bg-hub-green-dim rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Play :size="24" class="text-hub-green" />
        </div>
        <h3 class="font-semibold text-hub-text">No sessions yet</h3>
        <p class="text-hub-text-muted text-sm mt-1 mb-5">Complete your first session to see domain progress here.</p>
        <button
          @click="router.push('/setup')"
          class="inline-flex items-center gap-2 bg-hub-green text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors"
        >
          Get Started <ChevronRight :size="14" />
        </button>
      </div>
    </div>
  </div>
</template>
