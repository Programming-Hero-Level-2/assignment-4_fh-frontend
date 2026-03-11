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
import { TextField } from '@/components/shared/form/TextField';
import { LoginForm } from './_components/LoginForm';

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

      {/* Form */}
      <LoginForm />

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
