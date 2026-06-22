<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { usePracticeStore } from '@/stores/practiceStore'
import { practice as practiceApi } from '@/api/client'
import { Zap, Clock, ChevronRight, Loader2, Info } from 'lucide-vue-next'

const router        = useRouter()
const practiceStore = usePracticeStore()

const DOMAINS = [
  'Linux Fundamentals',
  'System Administration',
  'Cloud Computing',
  'Security',
  'DevOps Fundamentals',
  'Networking',
  'Storage',
]

const form = reactive({
  mode:                   'practice',
  questionCount:          10,
  durationMinutes:        30,
  showAnswersImmediately: true,
  domains:                [...DOMAINS],
})

const loading = ref(false)
const error   = ref('')

function toggleDomain(d) {
  const idx = form.domains.indexOf(d)
  if (idx === -1) form.domains.push(d)
  else if (form.domains.length > 1) form.domains.splice(idx, 1)
}

async function start() {
  error.value   = ''
  loading.value = true
  try {
    const { data } = await practiceApi.start({
      certification_id:        1,
      mode:                    form.mode,
      question_count:          form.questionCount,
      duration_minutes:        form.mode === 'exam' ? form.durationMinutes : null,
      show_answers_immediately: form.mode === 'practice' ? form.showAnswersImmediately : false,
      domains:                 form.domains,
    })
    practiceStore.setSession(data.session_id, data.config)
    router.push('/session')
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to start session. Check your connection.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-8">

    <div class="mb-8 animate-fade-up">
      <h1 class="text-2xl font-bold text-hub-text">Configure Session</h1>
      <p class="text-hub-text-muted text-sm mt-1">Set up your LFCA practice session below.</p>
    </div>

    <form @submit.prevent="start" class="space-y-5">

      <!-- Mode -->
      <div class="bg-hub-card border border-hub-border rounded-2xl p-5 animate-fade-up" style="animation-delay:40ms">
        <h3 class="text-sm font-semibold text-hub-text mb-3">Session Mode</h3>
        <div class="grid grid-cols-2 gap-3">
          <button
            v-for="m in ['practice', 'exam']"
            :key="m"
            type="button"
            @click="form.mode = m"
            class="flex flex-col items-start p-4 rounded-xl border-2 transition-all text-left"
            :class="form.mode === m
              ? 'border-hub-green bg-hub-green-dim'
              : 'border-hub-border bg-hub-bg hover:border-hub-border-hi'"
          >
            <div class="flex items-center gap-2 mb-2">
              <div class="w-7 h-7 rounded-lg flex items-center justify-center"
                   :class="form.mode === m ? 'bg-hub-green text-white' : 'bg-hub-border text-hub-text-muted'">
                <Zap v-if="m === 'practice'" :size="13" />
                <Clock v-else :size="13" />
              </div>
              <span class="text-sm font-semibold capitalize text-hub-text">{{ m }}</span>
            </div>
            <span class="text-xs text-hub-text-muted">
              {{ m === 'practice' ? 'Instant feedback, learn as you go' : 'Timed exam, answers revealed at end' }}
            </span>
          </button>
        </div>
      </div>

      <!-- Question count -->
      <div class="bg-hub-card border border-hub-border rounded-2xl p-5 animate-fade-up" style="animation-delay:80ms">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-semibold text-hub-text">Number of Questions</h3>
          <span class="font-mono font-bold text-hub-green text-lg">{{ form.questionCount }}</span>
        </div>
        <input
          v-model.number="form.questionCount"
          type="range" min="5" max="50" step="5"
          class="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#16a34a] bg-hub-bg"
        />
        <div class="flex justify-between text-xs text-hub-text-dim font-mono mt-2">
          <span>5 min</span><span>50 max</span>
        </div>
      </div>

      <!-- Duration — exam only -->
      <Transition name="page">
        <div v-if="form.mode === 'exam'" class="bg-hub-card border border-hub-border rounded-2xl p-5 animate-fade-up">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-semibold text-hub-text">Time Limit</h3>
            <span class="font-mono font-bold text-hub-green text-lg">{{ form.durationMinutes }}<span class="text-sm text-hub-text-muted font-normal"> min</span></span>
          </div>
          <input
            v-model.number="form.durationMinutes"
            type="range" min="10" max="120" step="10"
            class="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#16a34a] bg-hub-bg"
          />
          <div class="flex justify-between text-xs text-hub-text-dim font-mono mt-2">
            <span>10m</span><span>120m</span>
          </div>
        </div>
      </Transition>

      <!-- Immediate answers — practice only -->
      <Transition name="page">
        <div v-if="form.mode === 'practice'" class="bg-hub-card border border-hub-border rounded-2xl p-5 animate-fade-up">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-semibold text-hub-text">Show answers immediately</h3>
              <p class="text-xs text-hub-text-muted mt-0.5">See the correct answer and explanation after each question</p>
            </div>
            <button
              type="button"
              @click="form.showAnswersImmediately = !form.showAnswersImmediately"
              class="relative w-11 h-6 rounded-full transition-colors shrink-0 ml-4"
              :class="form.showAnswersImmediately ? 'bg-hub-green' : 'bg-hub-border'"
            >
              <span
                class="absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform"
                :class="form.showAnswersImmediately ? 'translate-x-5' : 'translate-x-0.5'"
              />
            </button>
          </div>
        </div>
      </Transition>

      <!-- Domain selection -->
      <div class="bg-hub-card border border-hub-border rounded-2xl p-5 animate-fade-up" style="animation-delay:120ms">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-hub-text">Domains</h3>
          <button type="button" @click="form.domains = [...DOMAINS]" class="text-xs text-hub-green font-medium hover:underline">
            Select all
          </button>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="d in DOMAINS"
            :key="d"
            type="button"
            @click="toggleDomain(d)"
            class="px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
            :class="form.domains.includes(d)
              ? 'border-hub-green bg-hub-green-dim text-hub-green'
              : 'border-hub-border bg-hub-bg text-hub-text-muted hover:border-hub-border-hi'"
          >
            {{ d }}
          </button>
        </div>
        <p class="text-xs text-hub-text-muted mt-3">
          {{ form.domains.length }} of {{ DOMAINS.length }} domains selected
        </p>
      </div>

      <div v-if="error" class="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
        <Info :size="14" class="text-hub-red mt-0.5 shrink-0" />
        <span class="text-hub-red text-sm">{{ error }}</span>
      </div>

      <button
        type="submit"
        :disabled="loading || form.domains.length === 0"
        class="w-full flex items-center justify-center gap-2 bg-hub-green hover:bg-green-700 text-white
               py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed
               active:scale-[0.99]"
      >
        <Loader2 v-if="loading" :size="15" class="animate-spin" />
        Begin Session
        <ChevronRight v-if="!loading" :size="15" />
      </button>
    </form>
  </div>
</template>
