import Link from 'next/link';

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-1.5 group ${className ?? ''}`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white text-base font-black shadow-sm transition-transform group-hover:scale-105">
        F
      </span>
      <span className="text-xl font-black tracking-tight text-foreground">
        Food<span className="text-primary">Hub</span>
      </span>
    </Link>
  );
}
