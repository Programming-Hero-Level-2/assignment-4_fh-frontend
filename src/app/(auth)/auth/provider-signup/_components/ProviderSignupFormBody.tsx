import { CheckboxField } from '@/components/shared/form';
import { TextField } from '@/components/shared/form/TextField';
import { SubmitButton } from '@/components/shared/SubmitButton';
import { FormMessage } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Lock, Mail, User } from 'lucide-react';
import Link from 'next/link';
import { useFormContext } from 'react-hook-form';

interface ProviderSignupFormBodyProps {
  isLoading: boolean;
}

export const ProviderSignupFormBody = ({
  isLoading,
}: ProviderSignupFormBodyProps) => {
  const {
    formState: { errors, isDirty, isSubmitting },
    watch,
  } = useFormContext();

  const terms = watch('terms');

  return (
    <>
      <TextField
        name="name"
        label="Full Name"
        placeholder="Enter your name"
        Icon={User}
      />
      <TextField
        name="email"
        label="Email Address"
        placeholder="Enter your email"
        Icon={Mail}
      />
      <TextField
        name="password"
        label="Password"
        placeholder="Enter your password"
        type="password"
        Icon={Lock}
      />

      {/* Terms */}
      <div>
        <div className="flex items-center">
          <CheckboxField name="terms" />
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
        {errors.terms && <FormMessage className="text-xs text-destructive" />}
      </div>

      <SubmitButton
        isLoading={isLoading}
        type="submit"
        loadingText="Creating Account..."
        disabled={!terms || isLoading || !isDirty || isSubmitting}
      >
        Create Provider Account
      </SubmitButton>
    </>
  );
};

ProviderSignupFormBody.displayName = 'ProviderSignupFormBody';
