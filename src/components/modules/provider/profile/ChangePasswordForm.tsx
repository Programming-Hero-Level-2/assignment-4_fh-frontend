'use client';

import { LoadingButton } from '@/components/shared/LoadingButton';
import { FormWrapper, TextInputField } from '@/components/shared/form';
import { Button } from '@/components/ui/button';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  changePasswordSchema,
  ChangePasswordFormValues,
} from './profile.schemas';
import { ProviderSectionHeader } from './ProviderSectionHeader';

export function ChangePasswordForm() {
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onBlur',
  });

  const {
    control,
    reset,
    formState: { isSubmitting },
  } = form;

  const handleSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    toast.success('Password changed successfully.');
    reset();
  };

  return (
    <div className="space-y-4">
      <ProviderSectionHeader
        title="Change Password"
        description="Use a strong password with at least 8 characters."
        icon={Lock}
        iconWrapperClassName="bg-orange-500/10"
        iconClassName="text-orange-500"
      />

      <FormWrapper
        form={form}
        onSubmit={handleSubmit}
        className="rounded-2xl border bg-card p-5 shadow-sm"
      >
        <div className="space-y-4">
          <TextInputField
            control={control}
            name="currentPassword"
            label="Current Password"
            type="password"
            placeholder="••••••••"
            inputClassName="h-11 rounded-xl"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <TextInputField
              control={control}
              name="newPassword"
              label="New Password"
              type="password"
              placeholder="••••••••"
              inputClassName="h-11 rounded-xl"
            />
            <TextInputField
              control={control}
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              inputClassName="h-11 rounded-xl"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            disabled={isSubmitting || !form.formState.isDirty}
            onClick={() => reset()}
          >
            Reset
          </Button>
          <LoadingButton
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting || !form.formState.isDirty}
            loadingText="Updating..."
            className="rounded-xl bg-orange-500 px-6 text-white hover:bg-orange-600"
          >
            Update Password
          </LoadingButton>
        </div>
      </FormWrapper>
    </div>
  );
}

ChangePasswordForm.displayName = 'ChangePasswordForm';
