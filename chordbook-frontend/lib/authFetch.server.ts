import { cookies } from 'next/headers';

const API = process.env.API_URL_INTERNAL!;
const COOKIE = process.env.JWT_COOKIE_NAME || 'strapi_jwt';

export async function authFetch(path: string, init: RequestInit = {}) {
  const cookieStore = await cookies();
  const jwt = cookieStore.get(COOKIE)?.value;
  if (!jwt) {
    throw new Error('UNAUTHORIZED');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${jwt}`);

  const res = await fetch(`${API}${path}`, { ...init, headers, cache: 'no-store' });
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error('UNAUTHORIZED');
    }
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${text}`);
  }
  return res.json();
}
