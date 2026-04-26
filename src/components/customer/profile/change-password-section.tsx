'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { FormWrapper, TextField } from '@/components/shared/form';
import {
  profilePasswordSchema,
  type ProfilePasswordFormValues,
} from '@/types/profile';
import { useState } from 'react';
import { updatePassword } from '@/services/profile';

export function ChangePasswordSection() {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ProfilePasswordFormValues>({
    resolver: zodResolver(profilePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ProfilePasswordFormValues) => {
    try {
      setIsLoading(true);
      const response = await updatePassword(
        data.currentPassword,
        data.newPassword,
      );

      if (response) {
        toast.success('Password changed successfully!');
        form.reset();
      }
    } catch (error) {
      console.log('Error changing password:', error);
      toast.error('Failed to change password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 mt-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/10">
          <Lock className="h-4 w-4 text-orange-500" />
        </div>
        <h2 className="font-semibold text-foreground">Change Password</h2>
      </div>

      <FormWrapper
        form={form}
        onSubmit={onSubmit}
        className="rounded-2xl border bg-card shadow-sm p-5 space-y-4"
      >
        <TextField
          name="currentPassword"
          label="Current Password"
          type="password"
          placeholder="••••••••"
          inputClassName="h-10 rounded-xl"
        />
        <div className="grid grid-cols-2 gap-4">
          <TextField
            name="newPassword"
            label="New Password"
            type="password"
            placeholder="••••••••"
            inputClassName="h-10 rounded-xl"
          />
          <TextField
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            inputClassName="h-10 rounded-xl"
          />
        </div>
        <div className="flex justify-end">
          <LoadingButton
            type="submit"
            disabled={isLoading || !form.formState.isDirty}
            loading={form.formState.isSubmitting || isLoading}
            loadingText="Updating..."
            className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl px-6"
          >
            Update Password
          </LoadingButton>
        </div>
      </FormWrapper>
    </>
  );
}
