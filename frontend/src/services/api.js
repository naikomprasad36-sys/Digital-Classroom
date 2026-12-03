import axios from 'axios';

// Shared Axios client for all backend API calls
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
});

// Automatically send JWT token (when saved) in every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Team API helpers go here (or create separate service files if needed):
// M2 (Auth):        export const loginApi = (data) => api.post('/auth/login', data);
// M1 (Quiz):        export const getQuizzes = () => api.get('/student/quiz');
// M3 (Attendance):  export const getAttendance = () => api.get('/student/attendance');
// M4 (Videos):      export const getVideos = () => api.get('/student/video-lectures');
// M5 (Notices):     export const getNotifications = () => api.get('/student/notifications');

export default api;
