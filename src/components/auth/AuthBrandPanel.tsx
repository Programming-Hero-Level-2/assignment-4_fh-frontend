import { Logo } from '@/components/shared/Logo';
import { AuthStatCard } from './AuthStatCard';

const BRAND_STATS = [
  { value: '500+', label: 'Restaurants' },
  { value: '50K+', label: 'Customers' },
  { value: '4.8★', label: 'Avg Rating' },
] as const;

export function AuthBrandPanel() {
  return (
    <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#E21B70] to-[#c8185f] text-white p-12">
      <Logo className="text-white [&_span]:text-white/90 [&_span:last-child]:text-yellow-300" />

      <div>
        <h2 className="text-4xl font-black leading-tight">
          Taste the world,
          <br />
          <span className="text-yellow-300">one click at a time</span>
        </h2>
        <p className="mt-4 text-white/70 text-lg leading-relaxed">
          Join thousands of food lovers who order from 500+ restaurants right to
          their doorstep.
        </p>
        <div className="mt-10 grid grid-cols-3 gap-4">
          {BRAND_STATS.map((stat) => (
            <AuthStatCard key={stat.label} {...stat} />
          ))}
        </div>
      </div>

      <p className="text-xs text-white/50">
        © {new Date().getFullYear()} FoodHub Inc. All rights reserved.
      </p>
    </div>
  );
}
