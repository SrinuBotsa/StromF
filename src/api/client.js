const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const KEYS = {
  ROLE_ADMIN:    'helios_token_admin',
  ROLE_SURVEYOR: 'helios_token_surveyor',
};

export function saveToken(token, role) {
  const key = KEYS[role] || KEYS.ROLE_SURVEYOR;
  localStorage.setItem(key, token);
}

export function saveRole(role) {
  localStorage.setItem('helios_role', role);
}

export function getToken(role) {
  if (role && KEYS[role]) return localStorage.getItem(KEYS[role]);
  // Fallback: surveyor first, then admin
  return (
    localStorage.getItem(KEYS.ROLE_SURVEYOR) ||
    localStorage.getItem(KEYS.ROLE_ADMIN) ||
    null
  );
}

export function getRole() {
  return localStorage.getItem('helios_role');
}

export function clearAuth(role) {
  if (role && KEYS[role]) {
    localStorage.removeItem(KEYS[role]);
  } else {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  }
  localStorage.removeItem('helios_role');
}

function resolveToken(path) {
  if (path.startsWith('/api/admin'))    return localStorage.getItem(KEYS.ROLE_ADMIN);
  if (path.startsWith('/api/surveyor')) return localStorage.getItem(KEYS.ROLE_SURVEYOR);
  return (
    localStorage.getItem(KEYS.ROLE_SURVEYOR) ||
    localStorage.getItem(KEYS.ROLE_ADMIN) ||
    null
  );
}

async function request(method, path, body = null, isFormData = false) {
  const token = resolveToken(path);
  const headers = {};

  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isFormData && body) headers['Content-Type'] = 'application/json';

  const options = { method, headers };
  if (body) options.body = isFormData ? body : JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);

  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try { const e = await res.json(); msg = e.message || e.error || msg; } catch {}
    throw new Error(msg);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const api = {
  get:      (path)           => request('GET',    path),
  post:     (path, body)     => request('POST',   path, body),
  put:      (path, body)     => request('PUT',    path, body),
  delete:   (path)           => request('DELETE', path),
  postForm: (path, formData) => request('POST',   path, formData, true),
  putForm:  (path, formData) => request('PUT',    path, formData, true),
};