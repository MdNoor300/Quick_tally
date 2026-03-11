import axios from 'axios';

const api = axios.create({
    baseURL: '', // Empty means it uses the current domain (Monolith setup)
    withCredentials: true, // Required for Laravel Sanctum cookies to be sent
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

api.interceptors.request.use(config => {
    config.headers['X-Requested-With'] = 'XMLHttpRequest';
    return config;
});

export default api;
