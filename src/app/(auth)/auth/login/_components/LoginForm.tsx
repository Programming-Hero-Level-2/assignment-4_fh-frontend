'use client';
import { FormWrapper } from '@/components/shared/form';
import { TextField } from '@/components/shared/form/TextField';
import { Button } from '@/components/ui/button';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import z from 'zod';
import { QuickDemoCredential } from './QuickDemoCredential';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

const LoginFormSchema = z.object({
  email: z
    .email('Invalid email address')
    .refine((value) => value.trim() !== '', 'Email is required'),
  password: z
    .string()
    .refine((value) => value.trim() !== '', 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof LoginFormSchema>;

export const LoginForm = () => {
  const router = useRouter();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const fillDemo = (email: string, password: string) => {
    form.setValue('email', email);
    form.setValue('password', password);
  };

  const handleSubmit = async (data: LoginFormData) => {
    console.log('Form submitted:', data);

    try {
      form.reset();
      toast.success('Login successful');
      router.push('/', { scroll: false });
    } catch (error) {
      console.log(error);
      toast.error('Login failed. Please check your credentials and try again.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Demo Logins */}
      <QuickDemoCredential fillDemo={fillDemo} />

      <FormWrapper
        form={form}
        onSubmit={() => form.handleSubmit(handleSubmit)}
        className="space-y-4"
      >
        <TextField
          control={form.control}
          name="email"
          label="Email Address"
          placeholder="Enter your email"
          Icon={Mail}
        />
        <TextField
          control={form.control}
          name="password"
          label="Password"
          placeholder="Enter your password"
          type="password"
          Icon={Lock}
        />
        <Button
          type="submit"
          className="w-full cursor-pointer h-11 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold"
          disabled={form.formState.isSubmitting || !form.formState.isDirty}
        >
          Sign In
        </Button>
      </FormWrapper>
    </div>
  );
};

LoginForm.displayName = 'LoginForm';
