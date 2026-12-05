import { request } from '../utils/api';

export const register = (payload) =>
  request('/auth/register', { method: 'POST', body: payload, token: null });

export const login = (payload) =>
  request('/auth/login', { method: 'POST', body: payload, token: null });

export const me = () => request('/auth/me');

export const updatePreferences = (payload) =>
  request('/auth/preferences', { method: 'PATCH', body: payload });
