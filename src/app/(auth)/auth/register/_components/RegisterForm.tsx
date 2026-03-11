'use client';
import { CheckboxField, FormWrapper } from '@/components/shared/form';
import { TextField } from '@/components/shared/form/TextField';
import { Button } from '@/components/ui/button';
import { FormMessage } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import z from 'zod';

const RegisterFormSchema = z.object({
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

type RegisterFormData = z.infer<typeof RegisterFormSchema>;

export const RegisterForm = () => {
  const router = useRouter();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(RegisterFormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      terms: false,
    },
  });

  const terms = useWatch({
    control: form.control,
    name: 'terms',
  });

  const handleSubmit = async (data: RegisterFormData) => {
    console.log('Form submitted:', data);

    try {
      form.reset();
      toast.success(
        'Register successful, please log in with your new credentials',
      );
      router.push('/auth/login', { scroll: false });
    } catch (error) {
      console.log(error);
      toast.error(
        'Registration failed. Please check your information and try again.',
      );
    }
  };

  return (
    <FormWrapper
      form={form}
      onSubmit={() => form.handleSubmit(handleSubmit)}
      className="space-y-4"
    >
      <TextField
        control={form.control}
        name="name"
        label="Full Name"
        placeholder="Enter your name"
        Icon={User}
      />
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

      {/* Terms */}
      <div className="flex items-center">
        <CheckboxField control={form.control} name="terms" />
        <Label
          htmlFor="terms"
          className="text-sm text-muted-foreground cursor-pointer leading-relaxed"
        >
          I agree to FoodHub&apos;s{' '}
          <Link href="#" className="text-primary hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="#" className="text-primary hover:underline">
            Privacy Policy
          </Link>
        </Label>
      </div>

      {form.formState.errors.terms && (
        <FormMessage className="text-xs text-destructive">
          {form.formState.errors.terms.message}
        </FormMessage>
      )}

      <Button
        type="submit"
        className="w-full cursor-pointer h-11 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold"
        disabled={!terms}
      >
        Create Account
      </Button>
    </FormWrapper>
  );
};

RegisterForm.displayName = 'RegisterForm';
