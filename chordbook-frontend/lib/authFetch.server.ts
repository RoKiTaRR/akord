import { cookies } from 'next/headers';
import { ApiError } from './apiError';

const API = process.env.API_URL_INTERNAL!;
const COOKIE = process.env.JWT_COOKIE_NAME || 'strapi_jwt';

export async function authFetch(path: string, init: RequestInit = {}) {
  const cookieStore = await cookies();
  const jwt = cookieStore.get(COOKIE)?.value;
  if (!jwt) {
    throw new ApiError(401, 'Authentication required');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${jwt}`);

  const res = await fetch(`${API}${path}`, { ...init, headers, cache: 'no-store' });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new ApiError(res.status, text || res.statusText);
  }
  return res.json();
}
