import { cookies } from 'next/headers';

const API = process.env.API_URL_INTERNAL!;
const COOKIE = process.env.JWT_COOKIE_NAME || 'strapi_jwt';

export async function authPost(path: string, data: any, method: 'POST' | 'PUT' = 'POST') {
  const cookieStore = await cookies();
  const jwt = cookieStore.get(COOKIE)?.value;
  if (!jwt) throw new Error('No auth');
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type':'application/json','Authorization':`Bearer ${jwt}` },
    body: JSON.stringify({ data }),
    cache: 'no-store'
  });
  if (!res.ok) {
    const t = await res.text().catch(()=> '');
    throw new Error(`HTTP ${res.status}: ${t}`);
  }
  return res.json();
}
