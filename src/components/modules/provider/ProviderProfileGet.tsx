'use client';

import { useRouter } from 'next/navigation';
import { ProviderCreateModal } from '@/components/modules/provider/profile/ProviderCreateModal';

export function ProviderProfileGet() {
  const router = useRouter();

  return (
    <>
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-10 text-center">
        <div className="absolute inset-0 bg-[linear-gradient(140deg,hsl(var(--background))_0%,hsl(var(--muted))_52%,hsl(var(--background))_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(226,27,112,0.22),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(226,27,112,0.14),transparent_30%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-size-[32px_32px] opacity-40" />
        <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-primary/18 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-primary/12 blur-3xl" />

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-115 w-180 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(226,27,112,0.28)_0%,rgba(226,27,112,0.12)_40%,transparent_72%)] blur-2xl" />
      </div>

      <ProviderCreateModal
        open
        onClose={() => router.replace('/')}
        onSuccess={() => router.refresh()}
      />
    </>
  );
}
