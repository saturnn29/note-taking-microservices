import axios from 'axios';

// The single source of truth for the backend URL.
// Injected at build time by Vite from the environment variable.
// Falls back to localhost for local development without Docker.
const BASE_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Bearer token to every request if one exists in sessionStorage
apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// --- Auth Endpoints ---
export const registerUser = (username, password) =>
  apiClient.post('/api/auth/register', { username, password });

export const loginUser = (username, password) =>
  apiClient.post('/api/auth/login', { username, password });

// --- Notes Endpoints ---
export const fetchNotes = () =>
  apiClient.get('/api/notes');

export const createNote = (content) =>
  apiClient.post('/api/notes', { content });

export const deleteNote = (id) =>
  apiClient.delete(`/api/notes/${id}`);

export default apiClient;
