import Link from 'next/link';
import { RegisterForm } from './_components/RegisterForm';

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-foreground">
          Create your account 🍕
        </h1>
        <p className="text-sm text-muted-foreground">
          Join FoodHub and start ordering today
        </p>
      </div>
      <RegisterForm />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/auth/login"
          className="text-primary font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
