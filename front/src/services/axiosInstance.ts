import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Intercepteur de requête : ajoute le token JWT s'il existe
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rh_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur de réponse : gère le 401 (token expiré ou invalide)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Éviter une boucle de redirection si on est déjà sur /login
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('rh_token');
      // Rediriger vers la page de connexion
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;