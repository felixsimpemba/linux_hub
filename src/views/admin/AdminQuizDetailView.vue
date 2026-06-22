<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { admin as adminApi } from '@/api/client'
import { ArrowLeft, Send, Users, BarChart3, Loader2, CheckCircle, XCircle, Zap } from 'lucide-vue-next'

const route  = useRoute()
const router = useRouter()
const id     = parseInt(route.params.id)

const quiz       = ref(null)
const results    = ref([])
const allUsers   = ref([])
const loading    = ref(true)
const inviting   = ref(false)
const activating = ref(false)
const error      = ref('')
const successMsg = ref('')

const selectedUserIds = ref([])
const tab = ref('results')

onMounted(async () => {
  try {
    const [quizRes, resultsRes, usersRes] = await Promise.all([
      adminApi.getQuiz(id),
      adminApi.results(id),
      adminApi.users(),
    ])
    quiz.value    = quizRes.data.data
    results.value = resultsRes.data.results
    allUsers.value = usersRes.data.data
  } catch {
    error.value = 'Failed to load quiz.'
  }
  loading.value = false
})

const invitedUserIds = computed(() =>
  quiz.value?.invitations?.map(i => i.user_id) ?? []
)

const uninvitedUsers = computed(() =>
  allUsers.value.filter(u => !invitedUserIds.value.includes(u.id))
)

function toggleUser(id) {
  const idx = selectedUserIds.value.indexOf(id)
  idx === -1 ? selectedUserIds.value.push(id) : selectedUserIds.value.splice(idx, 1)
}

async function sendInvites() {
  if (!selectedUserIds.value.length) return
  inviting.value = true
  error.value = ''
  successMsg.value = ''
  try {
    const { data } = await adminApi.inviteUsers(id, { user_ids: selectedUserIds.value })
    successMsg.value = data.message
    selectedUserIds.value = []
    const [quizRes] = await Promise.all([adminApi.getQuiz(id)])
    quiz.value = quizRes.data.data
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to send invites.'
  }
  inviting.value = false
}

async function activate() {
  activating.value = true
  try {
    await adminApi.activateQuiz(id)
    quiz.value.status = 'active'
  } catch {}
  activating.value = false
}

function statusColor(s) {
  return ({
    draft:  'bg-yellow-50 text-hub-yellow',
    active: 'bg-hub-green-dim text-hub-green',
    closed: 'bg-hub-bg text-hub-text-muted',
  })[s] || ''
}

const avgScore = computed(() => {
  if (!results.value.length) return 0
  return Math.round(results.value.reduce((sum, r) => sum + r.percentage, 0) / results.value.length)
})
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 py-8">
    <button @click="router.back()" class="flex items-center gap-2 text-hub-text-muted hover:text-hub-text text-sm mb-6 transition-colors">
      <ArrowLeft :size="16" /> Back
    </button>

    <div v-if="loading" class="flex items-center justify-center h-48">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <div v-else-if="!quiz" class="text-hub-red text-sm">{{ error || 'Quiz not found.' }}</div>

    <div v-else class="space-y-6">
      <!-- Header -->
      <div class="flex items-start justify-between gap-4 animate-fade-up">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="inline-block px-2.5 py-1 rounded-full text-xs font-medium capitalize" :class="statusColor(quiz.status)">
              {{ quiz.status }}
            </span>
          </div>
          <h1 class="text-2xl font-bold text-hub-text">{{ quiz.title }}</h1>
          <p v-if="quiz.description" class="text-hub-text-muted text-sm mt-1">{{ quiz.description }}</p>
          <p class="text-hub-text-muted text-xs mt-2">
            {{ quiz.question_count }} questions · {{ quiz.duration_minutes }} min
          </p>
        </div>
        <button
          v-if="quiz.status === 'draft'"
          @click="activate"
          :disabled="activating"
          class="flex items-center gap-2 bg-hub-green text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors shrink-0"
        >
          <Zap :size="14" /> Activate
        </button>
      </div>

      <!-- Tabs -->
      <div class="flex gap-1 border-b border-hub-border">
        <button
          v-for="t in ['results', 'invite']" :key="t"
          @click="tab = t"
          class="px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px"
          :class="tab === t ? 'border-hub-green text-hub-green' : 'border-transparent text-hub-text-muted hover:text-hub-text'"
        >
          <span v-if="t === 'results'" class="flex items-center gap-1.5">
            <BarChart3 :size="14" /> Results ({{ results.length }})
          </span>
          <span v-else class="flex items-center gap-1.5">
            <Users :size="14" /> Invite Users
          </span>
        </button>
      </div>

      <!-- Results tab -->
      <div v-if="tab === 'results'">
        <div v-if="!results.length" class="bg-hub-card border border-hub-border rounded-2xl p-10 text-center">
          <BarChart3 :size="28" class="text-hub-text-dim mx-auto mb-3" />
          <p class="text-hub-text-muted text-sm">No attempts yet.</p>
        </div>

        <div v-else class="space-y-4">
          <!-- Summary -->
          <div class="grid grid-cols-3 gap-4">
            <div class="bg-hub-card border border-hub-border rounded-2xl p-4 text-center">
              <p class="text-2xl font-bold font-mono text-hub-text">{{ results.length }}</p>
              <p class="text-xs text-hub-text-muted mt-1">Attempts</p>
            </div>
            <div class="bg-hub-card border border-hub-border rounded-2xl p-4 text-center">
              <p class="text-2xl font-bold font-mono" :class="avgScore >= 80 ? 'text-hub-green' : avgScore >= 50 ? 'text-hub-yellow' : 'text-hub-red'">
                {{ avgScore }}%
              </p>
              <p class="text-xs text-hub-text-muted mt-1">Avg Score</p>
            </div>
            <div class="bg-hub-card border border-hub-border rounded-2xl p-4 text-center">
              <p class="text-2xl font-bold font-mono text-hub-green">
                {{ results.filter(r => r.percentage >= 80).length }}
              </p>
              <p class="text-xs text-hub-text-muted mt-1">Passed (≥80%)</p>
            </div>
          </div>

          <!-- Table -->
          <div class="bg-hub-card border border-hub-border rounded-2xl overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-hub-border bg-hub-bg">
                  <th class="text-left px-5 py-3.5 text-hub-text-muted font-medium">User</th>
                  <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium">Score</th>
                  <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium hidden sm:table-cell">Status</th>
                  <th class="text-left px-4 py-3.5 text-hub-text-muted font-medium hidden md:table-cell">Completed</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in results" :key="r.user.id" class="border-b border-hub-border last:border-0">
                  <td class="px-5 py-4">
                    <p class="font-medium text-hub-text">{{ r.user.name }}</p>
                    <p class="text-xs text-hub-text-muted">{{ r.user.email }}</p>
                  </td>
                  <td class="px-4 py-4">
                    <span class="font-mono font-semibold" :class="r.percentage >= 80 ? 'text-hub-green' : r.percentage >= 50 ? 'text-hub-yellow' : 'text-hub-red'">
                      {{ r.score }}/{{ r.total_questions }} ({{ r.percentage }}%)
                    </span>
                  </td>
                  <td class="px-4 py-4 hidden sm:table-cell">
                    <span class="flex items-center gap-1 text-xs"
                          :class="r.percentage >= 80 ? 'text-hub-green' : 'text-hub-text-muted'">
                      <CheckCircle v-if="r.percentage >= 80" :size="13" />
                      <XCircle v-else :size="13" class="text-hub-text-dim" />
                      {{ r.status }}
                    </span>
                  </td>
                  <td class="px-4 py-4 text-hub-text-muted hidden md:table-cell text-xs">
                    {{ r.finished_at ? new Date(r.finished_at).toLocaleDateString() : '—' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Invite tab -->
      <div v-if="tab === 'invite'" class="space-y-4">
        <div v-if="invitedUserIds.length" class="bg-hub-card border border-hub-border rounded-2xl p-5">
          <h3 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide mb-3">Already Invited ({{ invitedUserIds.length }})</h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="inv in quiz.invitations" :key="inv.user_id"
              class="flex items-center gap-1.5 px-2.5 py-1 bg-hub-green-dim text-hub-green rounded-full text-xs font-medium"
            >
              <CheckCircle :size="11" />
              {{ inv.user?.name ?? inv.user_id }}
            </span>
          </div>
        </div>

        <div class="bg-hub-card border border-hub-border rounded-2xl p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide">Invite Users</h3>
            <span class="text-xs text-hub-text-muted">{{ selectedUserIds.length }} selected</span>
          </div>

          <p v-if="!uninvitedUsers.length" class="text-hub-text-muted text-sm">All users have already been invited.</p>

          <div v-else class="space-y-2 max-h-64 overflow-y-auto mb-4">
            <label
              v-for="u in uninvitedUsers" :key="u.id"
              class="flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors"
              :class="selectedUserIds.includes(u.id) ? 'border-hub-green bg-hub-green-dim' : 'border-hub-border hover:border-hub-border-hi'"
            >
              <input type="checkbox" :checked="selectedUserIds.includes(u.id)" @change="toggleUser(u.id)" class="accent-hub-green" />
              <div>
                <p class="text-sm font-medium text-hub-text">{{ u.name }}</p>
                <p class="text-xs text-hub-text-muted">{{ u.email }}</p>
              </div>
            </label>
          </div>

          <p v-if="error" class="text-hub-red text-sm mb-3">{{ error }}</p>
          <p v-if="successMsg" class="text-hub-green text-sm mb-3">{{ successMsg }}</p>

          <button
            v-if="uninvitedUsers.length"
            @click="sendInvites"
            :disabled="inviting || !selectedUserIds.length"
            class="flex items-center gap-2 bg-hub-green text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <Loader2 v-if="inviting" :size="14" class="animate-spin" />
            <Send v-else :size="14" />
            {{ inviting ? 'Sending...' : `Send Invites (${selectedUserIds.length})` }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
