import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Providers from '@/components/Providers';
import GlobalAITutor from '@/components/GlobalAITutor';
import LayoutShell from '@/components/LayoutShell';

export const metadata: Metadata = {
  title: 'IELTSPrep — AI-Powered IELTS & CEFR Practice',
  description:
    'Practice IELTS Speaking, Writing, Reading, and Listening with real-time voice transcription and instant AI band score evaluation.',
  icons: {
    icon: '/favicon.svg',
  },
  other: {
    google: 'notranslate',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="notranslate" translate="no">
      <head>
        <meta name="google" content="notranslate" />
      </head>
      <body
        suppressHydrationWarning
        className="notranslate antialiased min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
      >
        <Providers>
          <Navbar />
          <LayoutShell>{children}</LayoutShell>
          <GlobalAITutor />
        </Providers>
      </body>
    </html>
  );
}
