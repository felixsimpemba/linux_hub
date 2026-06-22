<script setup>
import { ref, onMounted, computed } from 'vue'
import { admin as adminApi, certifications as certApi } from '@/api/client'
import { Plus, Upload, Trash2, Loader2, BookOpen } from 'lucide-vue-next'

const questions   = ref([])
const certs       = ref([])
const loading     = ref(true)
const saving      = ref(false)
const importing   = ref(false)
const error       = ref('')
const successMsg  = ref('')
const tab         = ref('list')
const filterCertId = ref('')

const form = ref({
  certification_id: '',
  domain_id:        '',
  question:         '',
  correct_answer:   '',
  explanation:      '',
  options:          [{ option_text: '' }, { option_text: '' }, { option_text: '' }, { option_text: '' }],
})

const bulkJson = ref('')
const domainsByCert = ref({})

onMounted(async () => {
  try {
    const { data } = await certApi.list()
    certs.value = data.data
    if (certs.value.length) {
      form.value.certification_id = certs.value[0].id
      filterCertId.value = certs.value[0].id
      await loadDomains(certs.value[0].id)
    }
    await loadQuestions()
  } catch {}
  loading.value = false
})

async function loadDomains(certId) {
  if (domainsByCert.value[certId]) return
  // Derive from loaded questions or fetch from a domains endpoint
  // Using questions list as proxy
}

async function loadQuestions() {
  const params = {}
  if (filterCertId.value) params.certification_id = filterCertId.value
  const { data } = await adminApi.questions(params)
  questions.value = data.data || data
}

async function submitQuestion() {
  if (!form.value.question || !form.value.correct_answer) return (error.value = 'Question and correct answer are required.')
  const opts = form.value.options.filter(o => o.option_text.trim())
  if (opts.length < 2) return (error.value = 'At least 2 options are required.')
  saving.value = true
  error.value = successMsg.value = ''
  try {
    await adminApi.addQuestion({ ...form.value, options: opts })
    successMsg.value = 'Question added.'
    form.value.question = ''
    form.value.correct_answer = ''
    form.value.explanation = ''
    form.value.options = [{ option_text: '' }, { option_text: '' }, { option_text: '' }, { option_text: '' }]
    await loadQuestions()
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to add question.'
  }
  saving.value = false
}

async function bulkImport() {
  importing.value = true
  error.value = successMsg.value = ''
  try {
    const parsed = JSON.parse(bulkJson.value)
    const payload = Array.isArray(parsed) ? parsed : [parsed]
    const { data } = await adminApi.bulkImport({ questions: payload })
    successMsg.value = data.message
    bulkJson.value = ''
    await loadQuestions()
  } catch (e) {
    error.value = e.response?.data?.message || 'Invalid JSON or import failed.'
  }
  importing.value = false
}

async function remove(id) {
  if (!confirm('Delete this question?')) return
  await adminApi.deleteQuestion(id)
  questions.value = questions.value.filter(q => q.id !== id)
}

const domains = computed(() => [...new Set(questions.value.map(q => q.domain?.name).filter(Boolean))])
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 py-8">
    <div class="flex items-center justify-between mb-8 animate-fade-up">
      <div>
        <h1 class="text-2xl font-bold text-hub-text">Questions</h1>
        <p class="text-hub-text-muted text-sm mt-1">Add, import, or remove practice questions.</p>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex gap-1 border-b border-hub-border mb-6">
      <button v-for="t in ['list', 'add', 'import']" :key="t"
        @click="tab = t"
        class="px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px"
        :class="tab === t ? 'border-hub-green text-hub-green' : 'border-transparent text-hub-text-muted hover:text-hub-text'"
      >
        <span v-if="t === 'list'">All Questions ({{ questions.length }})</span>
        <span v-else-if="t === 'add'" class="flex items-center gap-1.5"><Plus :size="13" /> Add Question</span>
        <span v-else class="flex items-center gap-1.5"><Upload :size="13" /> Bulk Import</span>
      </button>
    </div>

    <!-- List -->
    <div v-if="tab === 'list'">
      <div v-if="loading" class="flex items-center justify-center h-48">
        <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
      </div>

      <div v-else-if="!questions.length" class="bg-hub-card border border-hub-border rounded-2xl p-12 text-center">
        <BookOpen :size="28" class="text-hub-text-dim mx-auto mb-3" />
        <p class="text-hub-text-muted">No questions yet. Add some above.</p>
      </div>

      <div v-else class="bg-hub-card border border-hub-border rounded-2xl overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-hub-border bg-hub-bg">
              <th class="text-left px-5 py-3.5 text-hub-text-muted font-medium">Question</th>
              <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium hidden sm:table-cell">Domain</th>
              <th class="px-4 py-3.5 w-10" />
            </tr>
          </thead>
          <tbody>
            <tr v-for="q in questions" :key="q.id" class="border-b border-hub-border last:border-0">
              <td class="px-5 py-4">
                <p class="text-hub-text line-clamp-2">{{ q.question }}</p>
                <p class="text-xs text-hub-green mt-0.5">✓ {{ q.correct_answer }}</p>
              </td>
              <td class="px-4 py-4 text-hub-text-muted text-xs hidden sm:table-cell">{{ q.domain?.name }}</td>
              <td class="px-4 py-4">
                <button @click="remove(q.id)" class="p-1.5 rounded-lg text-hub-text-muted hover:text-hub-red hover:bg-red-50 transition-colors">
                  <Trash2 :size="14" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add single question -->
    <div v-if="tab === 'add'" class="bg-hub-card border border-hub-border rounded-2xl p-6 space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-hub-text mb-1.5">Certification</label>
          <select v-model="form.certification_id"
            class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring">
            <option v-for="c in certs" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-hub-text mb-1.5">Domain ID</label>
          <input v-model.number="form.domain_id" type="number" placeholder="Domain ID"
            class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring" />
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-hub-text mb-1.5">Question <span class="text-hub-red">*</span></label>
        <textarea v-model="form.question" rows="3" placeholder="Enter the question text"
          class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring resize-none" />
      </div>

      <div>
        <label class="block text-sm font-medium text-hub-text mb-1.5">Answer Options</label>
        <div class="space-y-2">
          <input
            v-for="(opt, i) in form.options" :key="i"
            v-model="opt.option_text"
            :placeholder="`Option ${i + 1}`"
            class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring"
          />
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-hub-text mb-1.5">Correct Answer <span class="text-hub-red">*</span></label>
        <input v-model="form.correct_answer" type="text" placeholder="Must match one of the options exactly"
          class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring" />
      </div>

      <div>
        <label class="block text-sm font-medium text-hub-text mb-1.5">Explanation</label>
        <textarea v-model="form.explanation" rows="2" placeholder="Optional explanation shown after answering"
          class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring resize-none" />
      </div>

      <p v-if="error" class="text-hub-red text-sm">{{ error }}</p>
      <p v-if="successMsg" class="text-hub-green text-sm">{{ successMsg }}</p>

      <button @click="submitQuestion" :disabled="saving"
        class="flex items-center gap-2 bg-hub-green text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-50">
        <Loader2 v-if="saving" :size="14" class="animate-spin" />
        <Plus v-else :size="14" />
        {{ saving ? 'Saving...' : 'Add Question' }}
      </button>
    </div>

    <!-- Bulk import -->
    <div v-if="tab === 'import'" class="bg-hub-card border border-hub-border rounded-2xl p-6 space-y-4">
      <p class="text-sm text-hub-text-muted">
        Paste a JSON array of questions. Each item must have:
        <code class="text-xs bg-hub-bg px-1.5 py-0.5 rounded">certification_id, domain_id, question, correct_answer, options[]</code>
      </p>

      <div class="bg-hub-bg rounded-xl p-3 text-xs text-hub-text-muted font-mono border border-hub-border">
        [{"certification_id":1,"domain_id":1,"question":"What is Linux?","correct_answer":"A kernel","explanation":"...",<br>
        "options":[{"option_text":"A kernel"},{"option_text":"An OS"},{"option_text":"A shell"},{"option_text":"A compiler"}]}]
      </div>

      <textarea
        v-model="bulkJson"
        rows="10"
        placeholder="Paste JSON here..."
        class="w-full border border-hub-border rounded-xl px-3 py-2.5 text-sm font-mono text-hub-text bg-hub-bg focus:outline-none focus:ring-2 focus:ring-hub-green-ring resize-none"
      />

      <p v-if="error" class="text-hub-red text-sm">{{ error }}</p>
      <p v-if="successMsg" class="text-hub-green text-sm">{{ successMsg }}</p>

      <button @click="bulkImport" :disabled="importing || !bulkJson.trim()"
        class="flex items-center gap-2 bg-hub-green text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-50">
        <Loader2 v-if="importing" :size="14" class="animate-spin" />
        <Upload v-else :size="14" />
        {{ importing ? 'Importing...' : 'Import Questions' }}
      </button>
    </div>
  </div>
</template>
