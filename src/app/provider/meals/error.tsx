'use client';

import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative flex  items-center justify-center overflow-hidden  px-4 py-16 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <section className="relative w-full max-w-xl rounded-3xl border bg-background/90 p-8 shadow-xl backdrop-blur-sm sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <Alert variant="destructive" className="mb-4">
          <AlertTriangle className="h-4 w-4" />
          <span>{error.message || 'Unknown application error'}</span>
        </Alert>

        <div className="mt-6 justify-center grid gap-3">
          <Button onClick={reset} className="gap-2 rounded-md">
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
          {/* <Button asChild variant="outline" className="rounded-md">
            <Link href="/">Back to home</Link>
          </Button> */}
        </div>
      </section>
    </main>
  );
}
