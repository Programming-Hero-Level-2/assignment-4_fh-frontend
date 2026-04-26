'use client';

import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-rose-50 via-orange-50 to-amber-100 px-4 py-16 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-rose-300/35 blur-3xl dark:bg-rose-900/30" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-orange-300/35 blur-3xl dark:bg-orange-900/30" />

      <section className="relative w-full max-w-xl rounded-3xl border bg-background/90 p-8 shadow-xl backdrop-blur-sm sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Something went wrong
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            We hit an unexpected error
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Please try again. If this issue keeps happening, return to home and
            continue browsing.
          </p>

          <div className="mt-5 rounded-xl border bg-muted/40 p-3 text-left text-xs text-muted-foreground">
            <p className="line-clamp-3">
              {error.message || 'Unknown application error'}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Button onClick={reset} className="gap-2 rounded-md">
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
          <Button asChild variant="outline" className="rounded-md">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
