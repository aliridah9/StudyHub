import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: { email: string; password: string; firstName?: string; lastName?: string; role?: string }) =>
    api.post('/auth/register', data),
  getProfile: () => api.get('/auth/me'),
};

// Users API
export const usersApi = {
  getAll: () => api.get('/users'),
  getById: (id: string) => api.get(`/users/${id}`),
  update: (id: string, data: any) => api.patch(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
  verifyTutor: (id: string) => api.patch(`/users/${id}/verify`),
  getTutors: () => api.get('/users/tutors'),
  getMe: () => api.get('/users/me'),
};

// Hierarchy API
export const hierarchyApi = {
  getFullHierarchy: () => api.get('/hierarchy'),
  getGrades: () => api.get('/hierarchy/grades'),
  getSubjects: (gradeId?: string) => 
    api.get('/hierarchy/subjects', { params: gradeId ? { gradeId } : {} }),
  getChapters: (subjectId?: string) =>
    api.get('/hierarchy/chapters', { params: subjectId ? { subjectId } : {} }),
  createGrade: (data: { name: string; description?: string }) =>
    api.post('/hierarchy/grades', data),
  createSubject: (data: { name: string; description?: string; gradeId: string }) =>
    api.post('/hierarchy/subjects', data),
  createChapter: (data: { name: string; description?: string; subjectId: string }) =>
    api.post('/hierarchy/chapters', data),
  deleteGrade: (id: string) => api.delete(`/hierarchy/grades/${id}`),
  deleteSubject: (id: string) => api.delete(`/hierarchy/subjects/${id}`),
  deleteChapter: (id: string) => api.delete(`/hierarchy/chapters/${id}`),
};

// Resources API
export const resourcesApi = {
  getApproved: (filters?: { gradeId?: string; subjectId?: string; chapterId?: string; type?: string }) =>
    api.get('/resources', { params: filters }),
  getAll: (filters?: { gradeId?: string; subjectId?: string; chapterId?: string; type?: string; status?: string }) =>
    api.get('/resources/all', { params: filters }),
  getPending: () => api.get('/resources/pending'),
  getReported: () => api.get('/resources/reported'),
  getMy: () => api.get('/resources/my'),
  getById: (id: string) => api.get(`/resources/${id}`),
  create: (data: any) => api.post('/resources', data),
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/resources/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  update: (id: string, data: any) => api.patch(`/resources/${id}`, data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/resources/${id}/status`, { status }),
  report: (id: string, reason: string) =>
    api.post(`/resources/${id}/report`, { reason }),
  trackView: (id: string) => api.post(`/resources/${id}/view`),
  delete: (id: string) => api.delete(`/resources/${id}`),
};

// Q&A API
export const qandaApi = {
  getQuestions: (filters?: { subjectId?: string; chapterId?: string; isPriority?: boolean; isResolved?: boolean }) =>
    api.get('/qanda/questions', { params: filters }),
  getQuestionById: (id: string) => api.get(`/qanda/questions/${id}`),
  getAnswersByQuestion: (questionId: string) =>
    api.get(`/qanda/questions/${questionId}/answers`),
  getReportedQuestions: () => api.get('/qanda/questions/reported'),
  getReportedAnswers: () => api.get('/qanda/answers/reported'),
  createQuestion: (data: { title: string; content: string; subjectId?: string; chapterId?: string; isPriority?: boolean; tags?: string[] }) =>
    api.post('/qanda/questions', data),
  updateQuestion: (id: string, data: any) =>
    api.patch(`/qanda/questions/${id}`, data),
  upvoteQuestion: (id: string) => api.post(`/qanda/questions/${id}/upvote`),
  reportQuestion: (id: string, reason: string) =>
    api.post(`/qanda/questions/${id}/report`, { reason }),
  deleteQuestion: (id: string) => api.delete(`/qanda/questions/${id}`),
  createAnswer: (data: { content: string; questionId: string }) =>
    api.post('/qanda/answers', data),
  updateAnswer: (id: string, data: any) => api.patch(`/qanda/answers/${id}`, data),
  upvoteAnswer: (id: string) => api.post(`/qanda/answers/${id}/upvote`),
  reportAnswer: (id: string, reason: string) =>
    api.post(`/qanda/answers/${id}/report`, { reason }),
  deleteAnswer: (id: string) => api.delete(`/qanda/answers/${id}`),
};

// Tutoring API
export const tutoringApi = {
  createBooking: (data: { tutorId: string; sessionDateTime: string; notes?: string; durationMinutes?: number; subjectId?: string }) =>
    api.post('/tutoring/bookings', data),
  getMyBookings: () => api.get('/tutoring/bookings'),
  getAllBookings: () => api.get('/tutoring/bookings/all'),
  getBookingById: (id: string) => api.get(`/tutoring/bookings/${id}`),
  updateBooking: (id: string, data: any) =>
    api.patch(`/tutoring/bookings/${id}`, data),
  cancelBooking: (id: string, reason?: string) =>
    api.patch(`/tutoring/bookings/${id}/cancel`, { reason }),
  completeBooking: (id: string) =>
    api.patch(`/tutoring/bookings/${id}/complete`),
  createRating: (data: { tutorId: string; rating: number; review?: string; bookingId?: string }) =>
    api.post('/tutoring/ratings', data),
  getRatingsByTutor: (tutorId: string) =>
    api.get(`/tutoring/ratings/${tutorId}`),
  getTutorAverageRating: (tutorId: string) =>
    api.get(`/tutoring/ratings/${tutorId}/average`),
};

// Payouts API
export const payoutsApi = {
  getAll: (filters?: { type?: string; recipientId?: string }) =>
    api.get('/payouts', { params: filters }),
  getStats: () => api.get('/payouts/stats'),
  getById: (id: string) => api.get(`/payouts/${id}`),
  getByRecipient: (recipientId: string) =>
    api.get(`/payouts/recipient/${recipientId}`),
  create: (data: { recipientId: string; amount: number; type: string; date?: string; notes?: string }) =>
    api.post('/payouts', data),
  update: (id: string, data: any) => api.patch(`/payouts/${id}`, data),
  delete: (id: string) => api.delete(`/payouts/${id}`),
};

