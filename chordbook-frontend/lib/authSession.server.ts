import { ApiError } from './apiError';
import { authFetch } from './authFetch.server';

export async function getCurrentUser() {
  try {
    const user = await authFetch('/api/users/me');
    return user?.user ?? user?.data ?? user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
