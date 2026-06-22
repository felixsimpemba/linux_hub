<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { admin as adminApi, certifications as certApi } from '@/api/client'
import { ArrowLeft, Loader2, Send } from 'lucide-vue-next'

const router = useRouter()

const certs    = ref([])
const domains  = ref([])
const questions = ref([])
const loading  = ref(false)
const saving   = ref(false)
const error    = ref('')

const form = ref({
  title:            '',
  description:      '',
  certification_id: '',
  question_count:   10,
  duration_minutes: 30,
  domains:          [],
  scheduled_at:     '',
  expires_at:       '',
  question_ids:     [],
})

onMounted(async () => {
  loading.value = true
  try {
    const { data } = await certApi.list()
    certs.value = data.data
    if (certs.value.length) {
      form.value.certification_id = certs.value[0].id
      await loadQuestions()
    }
  } catch {}
  loading.value = false
})

async function loadQuestions() {
  const { data } = await adminApi.questions({ certification_id: form.value.certification_id })
  questions.value = data.data || data
}

function toggleDomain(name) {
  const idx = form.value.domains.indexOf(name)
  idx === -1 ? form.value.domains.push(name) : form.value.domains.splice(idx, 1)
}

function toggleQuestion(id) {
  const idx = form.value.question_ids.indexOf(id)
  idx === -1 ? form.value.question_ids.push(id) : form.value.question_ids.splice(idx, 1)
}

const uniqueDomains = computed(() => [...new Set(questions.value.map(q => q.domain?.name).filter(Boolean))])

async function submit() {
  if (!form.value.title) return (error.value = 'Title is required.')
  saving.value = true
  error.value  = ''
  try {
    const payload = { ...form.value }
    if (!payload.scheduled_at) delete payload.scheduled_at
    if (!payload.expires_at)   delete payload.expires_at
    if (!payload.domains.length) delete payload.domains
    if (!payload.question_ids.length) delete payload.question_ids
    await adminApi.createQuiz(payload)
    router.push('/admin/quizzes')
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to create quiz.'
  }
  saving.value = false
}
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <button @click="router.back()" class="flex items-center gap-2 text-hub-text-muted hover:text-hub-text text-sm mb-6 transition-colors">
      <ArrowLeft :size="16" /> Back
    </button>

    <h1 class="text-2xl font-bold text-hub-text mb-2">Create Quiz</h1>
    <p class="text-hub-text-muted text-sm mb-8">Configure the quiz, select questions, then invite users after creation.</p>

    <div v-if="loading" class="flex items-center justify-center h-48">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <form v-else @submit.prevent="submit" class="space-y-6">
      <!-- Basic info -->
      <div class="bg-hub-card border border-hub-border rounded-2xl p-6 space-y-4">
        <h2 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide">Details</h2>

        <div>
          <label class="block text-sm font-medium text-hub-text mb-1.5">Title <span class="text-hub-red">*</span></label>
          <input v-model="form.title" type="text" placeholder="e.g. LFCA Week 1 Assessment"
            class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring focus:border-hub-green" />
        </div>

        <div>
          <label class="block text-sm font-medium text-hub-text mb-1.5">Description</label>
          <textarea v-model="form.description" rows="3" placeholder="Optional description shown to participants"
            class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring focus:border-hub-green resize-none" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-hub-text mb-1.5">Questions</label>
            <input v-model.number="form.question_count" type="number" min="1" max="100"
              class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring focus:border-hub-green" />
          </div>
          <div>
            <label class="block text-sm font-medium text-hub-text mb-1.5">Duration (min)</label>
            <input v-model.number="form.duration_minutes" type="number" min="5" max="180"
              class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring focus:border-hub-green" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-hub-text mb-1.5">Scheduled At</label>
            <input v-model="form.scheduled_at" type="datetime-local"
              class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring focus:border-hub-green" />
          </div>
          <div>
            <label class="block text-sm font-medium text-hub-text mb-1.5">Expires At</label>
            <input v-model="form.expires_at" type="datetime-local"
              class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring focus:border-hub-green" />
          </div>
        </div>
      </div>

      <!-- Domains filter -->
      <div v-if="uniqueDomains.length" class="bg-hub-card border border-hub-border rounded-2xl p-6">
        <h2 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide mb-3">Domains (optional filter)</h2>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="d in uniqueDomains" :key="d"
            type="button"
            @click="toggleDomain(d)"
            class="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors"
            :class="form.domains.includes(d)
              ? 'bg-hub-green text-white border-hub-green'
              : 'border-hub-border text-hub-text-muted hover:border-hub-green hover:text-hub-green'"
          >{{ d }}</button>
        </div>
      </div>

      <!-- Select questions -->
      <div v-if="questions.length" class="bg-hub-card border border-hub-border rounded-2xl p-6">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide">Select Questions</h2>
          <span class="text-xs text-hub-text-muted">{{ form.question_ids.length }} selected</span>
        </div>
        <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
          <label
            v-for="q in questions" :key="q.id"
            class="flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors"
            :class="form.question_ids.includes(q.id)
              ? 'border-hub-green bg-hub-green-dim'
              : 'border-hub-border hover:border-hub-border-hi'"
          >
            <input
              type="checkbox"
              :value="q.id"
              :checked="form.question_ids.includes(q.id)"
              @change="toggleQuestion(q.id)"
              class="mt-0.5 accent-hub-green"
            />
            <div>
              <p class="text-sm text-hub-text leading-snug">{{ q.question }}</p>
              <p class="text-xs text-hub-text-muted mt-0.5">{{ q.domain?.name }}</p>
            </div>
          </label>
        </div>
      </div>

      <p v-if="error" class="text-hub-red text-sm bg-hub-red-dim rounded-xl px-4 py-3">{{ error }}</p>

      <button
        type="submit"
        :disabled="saving"
        class="w-full flex items-center justify-center gap-2 bg-hub-green text-white py-3 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        <Loader2 v-if="saving" :size="15" class="animate-spin" />
        <Send v-else :size="15" />
        {{ saving ? 'Creating...' : 'Create Quiz' }}
      </button>
    </form>
  </div>
</template>
