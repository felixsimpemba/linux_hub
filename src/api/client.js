import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  maxRedirects: 0,
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/auth'
    }
    return Promise.reject(err)
  }
)

export const auth = {
  register: (data)  => client.post('/auth/register', data),
  login:    (data)  => client.post('/auth/login', data),
  logout:   ()      => client.post('/auth/logout'),
  me:       ()      => client.get('/auth/me'),
}

export const certifications = {
  list:   ()     => client.get('/certifications'),
  select: (id)   => client.post('/user/certification/select', { certification_id: id }),
}

export const user = {
  progress: () => client.get('/user/progress'),
}

export const practice = {
  start:     (data)      => client.post('/practice/start', data),
  questions: (sid)       => client.get(`/practice/${sid}/questions`),
  answer:    (sid, data) => client.post(`/practice/${sid}/answer`, data),
  finish:    (sid)       => client.post(`/practice/${sid}/finish`),
  history:   ()          => client.get('/practice/history'),
}

export const quizzes = {
  my:     ()                    => client.get('/quizzes/my'),
  start:  (quizId)              => client.post(`/quizzes/${quizId}/start`),
  answer: (attemptId, data)     => client.post(`/quizzes/attempts/${attemptId}/answer`, data),
  finish: (attemptId)           => client.post(`/quizzes/attempts/${attemptId}/finish`),
}

export const admin = {
  // Users
  users:       ()        => client.get('/admin/users'),
  toggleAdmin: (id)      => client.post(`/admin/users/${id}/toggle-admin`),

  // Questions
  questions:   (params)  => client.get('/admin/questions', { params }),
  addQuestion: (data)    => client.post('/admin/questions', data),
  bulkImport:  (data)    => client.post('/admin/questions/bulk-import', data),
  deleteQuestion: (id)   => client.delete(`/admin/questions/${id}`),

  // Quizzes
  quizzes:      ()       => client.get('/admin/quizzes'),
  createQuiz:   (data)   => client.post('/admin/quizzes', data),
  getQuiz:      (id)     => client.get(`/admin/quizzes/${id}`),
  updateQuiz:   (id, d)  => client.put(`/admin/quizzes/${id}`, d),
  deleteQuiz:   (id)     => client.delete(`/admin/quizzes/${id}`),
  activateQuiz: (id)     => client.post(`/admin/quizzes/${id}/activate`),
  inviteUsers:  (id, d)  => client.post(`/admin/quizzes/${id}/invite`, d),
  results:      (id)     => client.get(`/admin/quizzes/${id}/results`),
}
