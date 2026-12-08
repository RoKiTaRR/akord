import { cookies } from 'next/headers';
import { normalizeLanguage } from './i18n';

export async function getLanguage() {
  const cookieStore = await cookies();
  return normalizeLanguage(cookieStore.get('lang')?.value);
}
