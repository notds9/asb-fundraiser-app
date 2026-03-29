'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from './LogoutButton';

export default function NavBar() {
  const pathname = usePathname();

  // Don't show nav on the login page
  if (pathname === '/login') return null;

  return (
    <nav className="bg-navy text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-carolina rounded-lg flex items-center justify-center font-bold text-sm">
              ASB
            </div>
            <span className="font-semibold text-lg hidden sm:block">
              Fundraiser Request Manager
            </span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/"
              className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-navy-light transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/settings"
              className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-navy-light transition-colors"
            >
              Settings
            </Link>
            <div className="w-px h-6 bg-white/20 mx-1" />
            <LogoutButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
