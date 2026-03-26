'use client';

import { Container } from '@/components/shared/Container';

const HERO_STATS = [
  { value: '500+', label: 'Restaurants' },
  { value: '~30 min', label: 'Avg. Delivery' },
  { value: '50K+', label: 'Happy Customers' },
] as const;

export function HomeHeroSection() {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-[#E21B70] via-[#c8185f] to-[#ff5fa0] text-white">
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='1' fill-rule='evenodd'%3E%3Ccircle cx='20' cy='20' r='1.5'/%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div
        className="absolute right-0 top-0 bottom-0 hidden w-2/5 lg:block"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&h=700&fit=crop')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          maskImage: 'linear-gradient(to right, transparent 0%, black 30%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 30%)',
          opacity: 0.35,
        }}
      />

      <Container className="relative py-20 md:py-28">
        <div className="max-w-xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/20 px-3 py-1.5 text-sm font-medium backdrop-blur-sm">
            🎉 Free delivery on your first 3 orders!
          </div>

          <h1 className="text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl md:text-6xl">
            Hungry?
            <br />
            <span className="text-yellow-300">We deliver happiness</span>
          </h1>

          <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
            Order from 500+ local restaurants. Fresh, fast, and always delicious
            — right to your door.
          </p>

          <div className="mt-10 flex flex-wrap gap-6">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-black">{stat.value}</p>
                <p className="mt-0.5 text-xs text-white/60">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
