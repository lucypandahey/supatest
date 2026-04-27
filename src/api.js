const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8787';

export async function recordConnection(payload) {
  await fetch(`${API_BASE}/api/connections`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function fetchAdminEvents() {
  const key = import.meta.env.VITE_ADMIN_KEY || 'change-me';
  const response = await fetch(`${API_BASE}/api/admin/connections`, {
    headers: { 'x-admin-key': key }
  });
  if (!response.ok) throw new Error('Admin key is not valid.');
  return response.json();
}
