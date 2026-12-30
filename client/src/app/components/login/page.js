'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LegacyLoginRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/login');
  }, [router]);

  return (
    <main className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
      Redirecting to login...
    </main>
  );
}
