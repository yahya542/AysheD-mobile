// Base URL configuration for dev/prod.
// Expo: set EXPO_PUBLIC_ip and EXPO_PUBLIC_port in mobile/.env (no spaces around '=').
const ip = (process.env.EXPO_PUBLIC_ip || process.env.ip || '').trim();
const port = (process.env.EXPO_PUBLIC_port || process.env.port || '').trim();

if (__DEV__ && (!ip || !port)) {
  console.warn('[API] IP atau port tidak terdefinisi. Periksa file .env');
}

const APISEC_BASE_URL = __DEV__
  ? `http://${ip}:${port}/`
  : 'https://voting-duta.biz.id';

const APIBE_BASE_URL = APISEC_BASE_URL;

async function request(baseUrl, path, options = {}) {
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  const url = `${cleanBase}${cleanPath}`;

  const { headers: optionHeaders, ...restOptions } = options;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...optionHeaders,
    },
    ...restOptions,
  });

  const responseText = await response.text();
  let data = {};
  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch (e) {
    data = { detail: 'Invalid JSON response from server' };
  }

  if (!response.ok) {
    console.error('API ERROR', url, response.status, responseText);
    const message = data?.detail || 'Request failed';
    throw new Error(
      Array.isArray(message)
        ? message.map((m) => m.msg || JSON.stringify(m)).join(', ')
        : message
    );
  }

  return data;
}

export const authApi = {
  login: (payload) => request(APISEC_BASE_URL, 'auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request(APISEC_BASE_URL, 'auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: (token) => request(APISEC_BASE_URL, 'auth/me', { headers: { Authorization: `Bearer ${token}` } }),
  logout: (token) => request(APISEC_BASE_URL, 'auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } }),
  loginLogs: (token) => request(APISEC_BASE_URL, 'admin/logs', { headers: { Authorization: `Bearer ${token}` } }),
  users: (token) => request(APISEC_BASE_URL, 'auth/users', { headers: { Authorization: `Bearer ${token}` } }),
  ufwLogs: (token) => request(APISEC_BASE_URL, 'admin/ufw-logs', { headers: { Authorization: `Bearer ${token}` } }),
  chartSummary: (token) => request(APISEC_BASE_URL, 'api/charts/login-summary', { headers: { Authorization: `Bearer ${token}` } }),
  suspendUser: (token, userId) => request(APISEC_BASE_URL, 'admin/suspend-user', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ user_id: userId }),
  }),
  unsuspendUser: (token, userId) => request(APISEC_BASE_URL, 'admin/unsuspend-user', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ user_id: userId }),
  }),
  deleteUser: (token, userId) => request(APISEC_BASE_URL, 'admin/delete-user', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ user_id: userId }),
  }),
};

export const apiBe = {
  sync: (token, body, lastSyncTimestamp) => {
    const params = new URLSearchParams();
    if (lastSyncTimestamp) params.append('last_sync_timestamp', lastSyncTimestamp);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const url = `/api/v1/transactions/sync${queryString}`;

    return request(APIBE_BASE_URL, url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
  },
};

export default { APISEC_BASE_URL, APIBE_BASE_URL };
