import axios from 'axios';

const api = axios.create({
    baseURL: '/api/admin', // Removed localhost domain for SPA monolith
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// Assuming CSRF token will be helpful for Laravel
api.interceptors.request.use(config => {
    config.headers['X-Requested-With'] = 'XMLHttpRequest';
    return config;
});

export default api;
