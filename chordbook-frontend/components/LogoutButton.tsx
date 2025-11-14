'use client';

export default function LogoutButton() {
  async function onClick() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  }

  return (
    <button onClick={onClick} className="px-3 py-2 border rounded">
      Logout
    </button>
  );
}
