'use client';
import { AuthPromptLink } from '@/components/modules/auth/AuthPromptLink';
import { FormWrapper } from '@/components/shared/form';
import { registerProvider } from '@/services/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import z from 'zod';
import { ProviderSignupFormBody } from './ProviderSignupFormBody';

const ProviderSignupFormSchema = z.object({
  name: z
    .string()
    .refine((value) => value.trim() !== '', 'Name is required')
    .min(3, 'Name must be at least 3 characters'),
  email: z
    .email('Invalid email address')
    .refine((value) => value.trim() !== '', 'Email is required'),
  password: z
    .string()
    .refine((value) => value.trim() !== '', 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  terms: z.boolean().refine((value) => value === true, {
    message: 'You must agree to the terms and conditions',
  }),
});

export type ProviderSignupFormType = z.infer<typeof ProviderSignupFormSchema>;

export const ProviderSignupForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const form = useForm<ProviderSignupFormType>({
    resolver: zodResolver(ProviderSignupFormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      terms: false,
    },
  });

  const handleSubmit = async (data: ProviderSignupFormType) => {
    try {
      setIsLoading(true);
      const response = await registerProvider(data);

      if (response.success) {
        form.reset();
        toast.success(
          'Provider account created, please log in with your new credentials',
        );
        router.push('/auth/login', { scroll: false });
      }
    } catch (error) {
      console.log(error);
      toast.error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FormWrapper form={form} onSubmit={handleSubmit} className="space-y-6">
      <ProviderSignupFormBody isLoading={isLoading} />

      <AuthPromptLink
        question="Already have an account?"
        linkText="Sign in"
        href="/auth/login"
      />
    </FormWrapper>
  );
};

ProviderSignupForm.displayName = 'ProviderSignupForm';
