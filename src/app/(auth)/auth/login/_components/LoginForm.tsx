'use client';
import { AuthPromptLink } from '@/components/modules/auth/AuthPromptLink';
import { FormWrapper } from '@/components/shared/form';
import { getCurrentUser, loginUser } from '@/services/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import z from 'zod';
import { LoginFormBody } from './LoginFormBody';
import { QuickCredentials } from './QuickCredentials';

const LoginFormSchema = z.object({
  email: z
    .email('Invalid email address')
    .refine((value) => value.trim() !== '', 'Email is required'),
  password: z
    .string()
    .refine((value) => value.trim() !== '', 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

export type LoginFormType = z.infer<typeof LoginFormSchema>;

export const LoginForm = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormType>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const fillDemo = ({ email, password }: LoginFormType) => {
    form.setValue('email', email, { shouldDirty: true, shouldTouch: true });
    form.setValue('password', password, {
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  const handleSubmit = async (data: LoginFormType) => {
    try {
      setIsLoading(true);
      const response = await loginUser({
        email: data.email,
        password: data.password,
      });

      if (response.success) {
        form.reset();
        toast.success('Login successful');
        const user = await getCurrentUser();
        const isAdmin = (user?.role ?? '').toLowerCase() === 'admin';
        // Admins go straight to the admin dashboard; no profile creation.
        router.push(isAdmin ? '/admin' : '/', { scroll: false });
      }
    } catch (error) {
      console.log(error);
      toast.error('Login failed. Please check your credentials and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <QuickCredentials setCredentials={fillDemo} />
      <FormWrapper form={form} onSubmit={handleSubmit} className="space-y-4">
        <LoginFormBody isLoading={isLoading} />
      </FormWrapper>

      <div className="space-y-2">
        <AuthPromptLink
          question="Don't have an account?"
          linkText="Sign up"
          href="/auth/register"
        />

        <AuthPromptLink
          question="Restaurant owner?"
          linkText="Apply here"
          href="/auth/provider-signup"
        />
      </div>
    </div>
  );
};

LoginForm.displayName = 'LoginForm';
