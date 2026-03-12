import { TextField } from '@/components/shared/form/TextField';
import { SubmitButton } from '@/components/shared/SubmitButton';
import { Lock, Mail } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

interface LoginFormBodyProps {
  isLoading: boolean;
}
export const LoginFormBody = ({ isLoading }: LoginFormBodyProps) => {
  const {
    formState: { isSubmitting, isDirty },
  } = useFormContext();
  return (
    <>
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
      <SubmitButton
        isLoading={isLoading}
        loadingText="Sign in..."
        disabled={isSubmitting || isLoading || !isDirty}
      >
        Sign In
      </SubmitButton>
    </>
  );
};

LoginFormBody.displayName = 'LoginFormBody';
