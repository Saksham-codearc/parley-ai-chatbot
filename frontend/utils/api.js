import { getToken, clearSession } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function request(path, options = {}) {
  const { method = 'GET', body, token, headers: extraHeaders = {}, ...rest } = options;
  const headers = { ...extraHeaders };
  const authToken = token !== undefined ? token : getToken();

  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) clearSession();
    throw new Error(data.message || 'Request failed.');
  }

  return data;
}
