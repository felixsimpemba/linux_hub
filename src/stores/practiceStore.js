import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePracticeStore = defineStore('practice', () => {
  const sessionId            = ref(null)
  const config               = ref(null)
  const questions            = ref([])
  const currentIndex         = ref(0)
  const answers              = ref({})       // { questionId: { selected, correct, correctAnswer, explanation } }
  const results              = ref(null)

  function setSession(id, cfg) {
    sessionId.value    = id
    config.value       = cfg
    questions.value    = []
    currentIndex.value = 0
    answers.value      = {}
    results.value      = null
  }

  function setQuestions(qs) {
    questions.value = qs
  }

  function recordAnswer(questionId, payload) {
    answers.value[questionId] = payload
  }

  function nextQuestion() {
    if (currentIndex.value < questions.value.length - 1) {
      currentIndex.value++
    }
  }

  function setResults(data) {
    results.value = data
  }

  function reset() {
    sessionId.value    = null
    config.value       = null
    questions.value    = []
    currentIndex.value = 0
    answers.value      = {}
    results.value      = null
  }

  return {
    sessionId, config, questions, currentIndex, answers, results,
    setSession, setQuestions, recordAnswer, nextQuestion, setResults, reset,
  }
})
