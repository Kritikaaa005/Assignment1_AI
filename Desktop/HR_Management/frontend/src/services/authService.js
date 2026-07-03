import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // required for HTTPOnly cookie to be sent/received
});

// On every response, if 401 comes back, it means session/token is invalid
// (expired subscription, expired JWT, logged out from another tab, etc.)
// Components handle redirect — service just throws cleanly.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export const login = async ({ username, password }) => {
  const res = await API.post('/auth/login', { username, password });
  return res.data; // { user: { id, name, role }, message }
};

export const getMe = async () => {
  const res = await API.get('/auth/me');
  return res.data; // { user: { id, name, role } }
};

export const logout = async () => {
  await API.post('/auth/logout');
};

export default API;
