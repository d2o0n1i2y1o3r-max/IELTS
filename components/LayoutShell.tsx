'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getStoredUser, UserProfile } from '@/lib/userAuth';

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setUserProfile(getStoredUser());
    setHydrated(true);
    const onAuth = () => setUserProfile(getStoredUser());
    window.addEventListener('ielts_auth_changed', onAuth);
    return () => window.removeEventListener('ielts_auth_changed', onAuth);
  }, []);

  const hideSidebar =
    !hydrated ||
    !userProfile ||
    pathname === '/ai-tutor' ||
    pathname === '/ai-live' ||
    pathname === '/voice-only';

  if (hideSidebar) {
    return (
      <div className="flex flex-col min-h-screen w-full">
        <main className="flex-1 w-full">{children}</main>
      </div>
    );
  }

  return (
    <div className="md:pl-64 flex flex-col min-h-screen">
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        © 2026 IELTSPrep — AI-Powered IELTS &amp; CEFR Practice.
      </footer>
    </div>
  );
}
