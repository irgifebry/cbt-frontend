import axios from 'axios';
import { mapCbtError } from '../lib/cbtErrors.js';
import { bacaSesiCbt } from '../lib/sesiCbt.js';

// Klien terpisah untuk cbt-api. Pada mode internal (default), identitas
// berasal dari sesi CBT sendiri (cbt_token/cbt_peran), bukan sesi LMS.
const cbtApi = axios.create({
  baseURL: import.meta.env.VITE_CBT_API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

cbtApi.interceptors.request.use((config) => {
  // Cabang `lms` hanya seam migrasi (user_token); belum diaktifkan/diuji.
  const token =
    import.meta.env.VITE_CBT_AUTH_MODE === 'lms'
      ? window.localStorage.getItem('user_token')
      : bacaSesiCbt(window.localStorage)?.token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

cbtApi.interceptors.response.use(
  (response) => response,
  (error) => {
    throw mapCbtError(error);
  },
);

export default cbtApi;
