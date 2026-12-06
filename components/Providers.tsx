'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import i18n from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { AITutorMonitorProvider } from '@/components/AITutorMonitorProvider';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme, setLanguage } = useAppStore();

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('speakprep_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
      } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(prefersDark ? 'dark' : 'light');
      }

      const savedLang = localStorage.getItem('speakprep_lang') as 'en' | 'uz' | 'ru';
      if (savedLang && ['en', 'uz', 'ru'].includes(savedLang)) {
        setLanguage(savedLang);
        i18n.changeLanguage(savedLang);
      }

      // Check registration status
      const isPublicUnlockedRoute =
        pathname === '/' ||
        pathname === '/auth' ||
        pathname.startsWith('/admin') ||
        pathname.startsWith('/games') ||
        pathname.startsWith('/tools') ||
        pathname.startsWith('/guide');

      const checkAuth = () => {
        const profile = localStorage.getItem('ielts_user_profile');
        const adminSess = localStorage.getItem('ieltsprep_admin_session');
        const hasUser = Boolean(profile || adminSess);
        setIsAuthorized(hasUser);

        // Only guard member-only routes; O'yinlar (/games), Vositalar (/tools), Qo'llanma (/guide), / and /auth stay unlocked
        if (!hasUser && !isPublicUnlockedRoute) {
          router.replace('/auth');
        }
      };

      checkAuth();
      window.addEventListener('ielts_auth_changed', checkAuth);
      return () => window.removeEventListener('ielts_auth_changed', checkAuth);
    }
  }, [setTheme, setLanguage, pathname, router]);

  const isPublicUnlockedRoute =
    pathname === '/' ||
    pathname === '/auth' ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/games') ||
    pathname.startsWith('/tools') ||
    pathname.startsWith('/guide');

  // Protected route gate
  if (mounted && !isPublicUnlockedRoute && isAuthorized === false) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto text-xl font-bold animate-pulse">
            🔒
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">
            Iltimos, avval ro'yxatdan o'ting
          </h2>
          <p className="text-xs text-slate-500">
            Ro'yxatdan o'tish sahifasiga yo'naltirilmoqda...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div suppressHydrationWarning>
      <AITutorMonitorProvider>{children}</AITutorMonitorProvider>
    </div>
  );
}
