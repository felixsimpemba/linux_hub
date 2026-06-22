<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { admin as adminApi } from '@/api/client'
import { Users, ClipboardList, BookOpen, Plus, ChevronRight, Loader2 } from 'lucide-vue-next'

const router  = useRouter()
const loading = ref(true)
const stats   = ref({ users: 0, quizzes: 0, questions: 0 })

onMounted(async () => {
  try {
    const [usersRes, quizzesRes, questionsRes] = await Promise.all([
      adminApi.users(),
      adminApi.quizzes(),
      adminApi.questions(),
    ])
    stats.value.users     = usersRes.data.data.length
    stats.value.quizzes   = quizzesRes.data.data.length
    stats.value.questions = questionsRes.data.total ?? questionsRes.data.data?.length ?? 0
  } catch {}
  loading.value = false
})

const cards = [
  { label: 'Total Users',     key: 'users',     icon: Users,         to: '/admin/users' },
  { label: 'Quizzes Created', key: 'quizzes',   icon: ClipboardList, to: '/admin/quizzes' },
  { label: 'Questions',       key: 'questions', icon: BookOpen,      to: '/admin/questions' },
]

const actions = [
  { label: 'Create New Quiz',     to: '/admin/quizzes/create', icon: Plus,          desc: 'Schedule a quiz and invite users' },
  { label: 'Manage Quizzes',      to: '/admin/quizzes',        icon: ClipboardList, desc: 'View results and manage existing quizzes' },
  { label: 'Upload Questions',    to: '/admin/questions',      icon: BookOpen,      desc: 'Add or bulk-import practice questions' },
  { label: 'Manage Users',        to: '/admin/users',          icon: Users,         desc: 'View users and manage admin access' },
]
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-8">
    <div class="mb-8 animate-fade-up">
      <div class="flex items-center gap-2 mb-1">
        <span class="px-2 py-0.5 rounded-full bg-hub-green-dim text-hub-green text-xs font-semibold uppercase tracking-wide">Admin</span>
      </div>
      <h1 class="text-2xl font-bold text-hub-text">Admin Dashboard</h1>
      <p class="text-hub-text-muted text-sm mt-1">Manage quizzes, questions, and users.</p>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-48">
      <Loader2 :size="28" class="animate-spin text-hub-text-dim" />
    </div>

    <div v-else class="space-y-6">
      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 stagger">
        <div
          v-for="card in cards" :key="card.key"
          @click="router.push(card.to)"
          class="bg-hub-card border border-hub-border rounded-2xl p-5 flex items-center gap-4 cursor-pointer hover:border-hub-green transition-colors"
        >
          <div class="w-11 h-11 bg-hub-green-dim rounded-xl flex items-center justify-center shrink-0">
            <component :is="card.icon" :size="20" class="text-hub-green" />
          </div>
          <div>
            <p class="text-2xl font-bold font-mono text-hub-text">{{ stats[card.key] }}</p>
            <p class="text-hub-text-muted text-sm">{{ card.label }}</p>
          </div>
        </div>
      </div>

      <!-- Quick actions -->
      <div>
        <h2 class="text-sm font-semibold text-hub-text-muted uppercase tracking-wide mb-3">Quick Actions</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            v-for="action in actions" :key="action.to"
            @click="router.push(action.to)"
            class="bg-hub-card border border-hub-border rounded-2xl p-5 flex items-center justify-between gap-4 text-left hover:border-hub-green transition-colors"
          >
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 bg-hub-bg rounded-xl flex items-center justify-center shrink-0">
                <component :is="action.icon" :size="17" class="text-hub-text-muted" />
              </div>
              <div>
                <p class="font-semibold text-hub-text text-sm">{{ action.label }}</p>
                <p class="text-hub-text-muted text-xs mt-0.5">{{ action.desc }}</p>
              </div>
            </div>
            <ChevronRight :size="16" class="text-hub-text-dim shrink-0" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
