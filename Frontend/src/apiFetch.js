import { request } from './request';

// Only attach the session to the configured API, including private downloads.
export function apiFetch(input, options = {}) {
  const url = new URL(input, window.location.href);
  const api = new URL(import.meta.env.VITE_API_URL, window.location.href);
  if (url.origin !== api.origin) throw new Error('Unexpected API origin');
  const headers = new Headers(options.headers);
  const token = localStorage.getItem('token');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return request(url, { ...options, headers });
}
