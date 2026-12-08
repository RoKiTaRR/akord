import { cookies } from 'next/headers';
import { ApiError } from './apiError';

const API = process.env.API_URL_INTERNAL!;
const COOKIE = process.env.JWT_COOKIE_NAME || 'strapi_jwt';

export async function authPost(
  path: string,
  data: any,
  method: 'POST' | 'PUT' | 'DELETE' = 'POST'
) {
  const cookieStore = await cookies();
  const jwt = cookieStore.get(COOKIE)?.value;
  if (!jwt) throw new ApiError(401, 'Authentication required');
  const init: RequestInit = {
    method,
    headers: { 'Content-Type':'application/json','Authorization':`Bearer ${jwt}` },
    cache: 'no-store',
  };
  if (method !== 'DELETE') {
    init.body = JSON.stringify({ data });
  }

  const res = await fetch(`${API}${path}`, init);
  if (!res.ok) {
    const t = await res.text().catch(()=> '');
    throw new ApiError(res.status, t || res.statusText);
  }
  return res.json();
}
