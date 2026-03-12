import { Logo } from '@/components/shared/Logo';
import Link from 'next/link';

type AuthFormPanelProps = {
  children: React.ReactNode;
};

export function AuthFormPanel({ children }: AuthFormPanelProps) {
  return (
    <div className="flex flex-col items-center justify-center p-6 sm:p-10">
      <div className="lg:hidden mb-8">
        <Logo />
      </div>

      <div className="w-full max-w-md">{children}</div>

      <AuthTermsFooter />
    </div>
  );
}

function AuthTermsFooter() {
  return (
    <p className="mt-8 text-xs text-muted-foreground text-center">
      By continuing, you agree to FoodHub&apos;s{' '}
      <Link href="#" className="text-primary hover:underline">
        Terms
      </Link>{' '}
      &amp;{' '}
      <Link href="#" className="text-primary hover:underline">
        Privacy Policy
      </Link>
    </p>
  );
}
