<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { admin as adminApi } from '@/api/client'
import { Plus, Eye, Trash2, Zap, Loader2, ClipboardList } from 'lucide-vue-next'

const router  = useRouter()
const quizzes = ref([])
const loading = ref(true)
const error   = ref('')

async function load() {
  try {
    const { data } = await adminApi.quizzes()
    quizzes.value = data.data
  } catch {
    error.value = 'Failed to load quizzes.'
  }
  loading.value = false
}

onMounted(load)

async function activate(id) {
  await adminApi.activateQuiz(id)
  await load()
}

async function remove(id) {
  if (!confirm('Delete this quiz?')) return
  await adminApi.deleteQuiz(id)
  await load()
}

const statusColor = (s) => ({
  draft:  'bg-yellow-50 text-hub-yellow',
  active: 'bg-hub-green-dim text-hub-green',
  closed: 'bg-hub-bg text-hub-text-muted',
})[s] || 'bg-hub-bg text-hub-text-muted'

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-8">
    <div class="flex items-center justify-between mb-8 animate-fade-up">
      <div>
        <h1 class="text-2xl font-bold text-hub-text">Quizzes</h1>
        <p class="text-hub-text-muted text-sm mt-1">Create, manage, and view results for quizzes.</p>
      </div>
      <button
        @click="router.push('/admin/quizzes/create')"
        class="flex items-center gap-2 bg-hub-green text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors"
      >
        <Plus :size="15" /> New Quiz
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-48">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <div v-else-if="error" class="text-hub-red text-sm bg-hub-red-dim rounded-xl px-4 py-3">{{ error }}</div>

    <div v-else-if="!quizzes.length" class="bg-hub-card border border-hub-border rounded-2xl p-12 text-center">
      <ClipboardList :size="32" class="text-hub-text-dim mx-auto mb-3" />
      <h3 class="font-semibold text-hub-text">No quizzes yet</h3>
      <button
        @click="router.push('/admin/quizzes/create')"
        class="mt-4 inline-flex items-center gap-2 bg-hub-green text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors"
      >
        <Plus :size="14" /> Create your first quiz
      </button>
    </div>

    <div v-else class="bg-hub-card border border-hub-border rounded-2xl overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-hub-border bg-hub-bg">
            <th class="text-left px-5 py-3.5 text-hub-text-muted font-medium">Title</th>
            <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium hidden md:table-cell">Scheduled</th>
            <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium hidden sm:table-cell">Invited</th>
            <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium hidden sm:table-cell">Attempts</th>
            <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium">Status</th>
            <th class="px-4 py-3.5" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="quiz in quizzes" :key="quiz.id"
            class="border-b border-hub-border last:border-0 hover:bg-hub-bg transition-colors"
          >
            <td class="px-5 py-4">
              <p class="font-medium text-hub-text">{{ quiz.title }}</p>
              <p class="text-hub-text-muted text-xs mt-0.5">{{ quiz.question_count }} questions · {{ quiz.duration_minutes }} min</p>
            </td>
            <td class="px-4 py-4 text-hub-text-muted hidden md:table-cell">{{ fmtDate(quiz.scheduled_at) }}</td>
            <td class="px-4 py-4 text-hub-text-muted hidden sm:table-cell">{{ quiz.invitations_count }}</td>
            <td class="px-4 py-4 text-hub-text-muted hidden sm:table-cell">{{ quiz.attempts_count }}</td>
            <td class="px-4 py-4">
              <span class="inline-block px-2.5 py-1 rounded-full text-xs font-medium capitalize" :class="statusColor(quiz.status)">
                {{ quiz.status }}
              </span>
            </td>
            <td class="px-4 py-4">
              <div class="flex items-center gap-1 justify-end">
                <button
                  v-if="quiz.status === 'draft'"
                  @click="activate(quiz.id)"
                  class="p-1.5 rounded-lg text-hub-text-muted hover:text-hub-green hover:bg-hub-green-dim transition-colors"
                  title="Activate"
                >
                  <Zap :size="15" />
                </button>
                <button
                  @click="router.push(`/admin/quizzes/${quiz.id}`)"
                  class="p-1.5 rounded-lg text-hub-text-muted hover:text-hub-text hover:bg-hub-bg transition-colors"
                  title="View"
                >
                  <Eye :size="15" />
                </button>
                <button
                  @click="remove(quiz.id)"
                  class="p-1.5 rounded-lg text-hub-text-muted hover:text-hub-red hover:bg-red-50 transition-colors"
                  title="Delete"
                >
                  <Trash2 :size="15" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
