'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { FormWrapper } from '@/components/shared/form';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';

type LoginForm = { email: string; password: string };

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginForm>({
    defaultValues: { email: '', password: '' },
  });
  const { register } = form;

  const fillDemo = (email: string) => {
    form.setValue('email', email);
    form.setValue('password', 'demo1234');
  };

  function handleLogin() {
    router.push('/');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-foreground">Welcome back 👋</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to your FoodHub account
        </p>
      </div>

      {/* Quick Demo Logins */}
      <div className="rounded-xl border bg-muted/50 p-4 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Quick Demo Access
        </p>
        <div className="flex gap-2 flex-wrap">
          {[
            { role: 'Customer', email: 'alice@example.com' },
            { role: 'Provider', email: 'carol@example.com' },
            { role: 'Admin', email: 'grace@example.com' },
          ].map(({ role, email }) => (
            <button
              key={role}
              onClick={() => fillDemo(email)}
              className="text-xs px-3 py-1.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 transition-colors font-medium"
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      <FormWrapper form={form} onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Email address</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              {...register('email', { required: 'Email is required' })}
              type="email"
              className="pl-9 h-11 rounded-xl"
              placeholder="alice@example.com"
              autoComplete="email"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Password</Label>
            <Link href="#" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              {...register('password', { required: 'Password is required' })}
              type={showPassword ? 'text' : 'password'}
              className="pl-9 pr-10 h-11 rounded-xl"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-11 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold"
        >
          Sign In
        </Button>
      </FormWrapper>

      <div className="relative">
        <Separator />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-xs text-muted-foreground">
          or continue with
        </span>
      </div>

      {/* Social Logins */}
      <div className="grid grid-cols-2 gap-3">
        {['Google', 'Apple'].map((provider) => (
          <Button
            key={provider}
            variant="outline"
            className="h-11 rounded-xl font-medium"
          >
            {provider === 'Google' ? '🔵' : '⚫'} {provider}
          </Button>
        ))}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href="/auth/register"
          className="text-primary font-semibold hover:underline"
        >
          Sign up free
        </Link>
      </p>
    </div>
  );
}
