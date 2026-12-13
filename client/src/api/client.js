import axios from 'axios';

// Vite proxy preusmjerava /api na Express server (vidi vite.config.js).
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

export function errorMessage(err, fallback = 'Došlo je do greške.') {
  return err?.response?.data?.error || fallback;
}

export default api;
