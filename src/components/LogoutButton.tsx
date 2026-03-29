'use client';

import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-navy-light transition-colors text-white/80 hover:text-white"
    >
      Log Out
    </button>
  );
}
