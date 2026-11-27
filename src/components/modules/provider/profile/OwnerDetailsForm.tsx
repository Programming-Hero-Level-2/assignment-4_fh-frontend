'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { FormWrapper } from '@/components/shared/form';
import { updateProfile } from '@/services/profile';
import type { Profile } from '@/types/profile';
import { getInitials, mapProfileToOwnerValues } from './profile.form-utils';
import {
  OwnerDetailsFormValues,
  ownerDetailsSchema,
} from './profile.schemas';
import { ProviderSectionHeader } from './ProviderSectionHeader';
import {
  OwnerDetailsFields,
  OwnerFormActions,
  OwnerIdentityCard,
  OwnerNotes,
} from './OwnerDetailsSections';

type OwnerDetailsFormProps = {
  profile: Profile | null;
};

export function OwnerDetailsForm({ profile }: OwnerDetailsFormProps) {
  const router = useRouter();

  const form = useForm<OwnerDetailsFormValues>({
    resolver: zodResolver(ownerDetailsSchema),
    defaultValues: mapProfileToOwnerValues(profile),
    mode: 'onBlur',
  });

  const {
    control,
    reset,
    formState: { isSubmitting, isDirty },
  } = form;

  const ownerName = useWatch({ control, name: 'ownerName' }) || 'Owner';
  const ownerEmail = useWatch({ control, name: 'ownerEmail' }) || 'No email';

  const initials = getInitials(ownerName);

  const handleSubmit = async (data: OwnerDetailsFormValues) => {
    try {
      const updated = await updateProfile({
        name: data.ownerName,
        email: data.ownerEmail,
        phone: data.ownerPhone,
        // Not edited here; undefined keys are dropped from the JSON body.
        avatar: undefined,
        address: undefined,
      });

      reset({
        ownerName: updated.name || data.ownerName,
        ownerEmail: updated.email || data.ownerEmail,
        ownerPhone: updated.phone ?? data.ownerPhone,
      });
      toast.success('Owner details updated successfully.');
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to update owner details.',
      );
    }
  };

  return (
    <div className="space-y-4">
      <ProviderSectionHeader
        title="Owner Details"
        description="Keep the account holder information accurate for support and payouts."
        icon={User}
        iconWrapperClassName="bg-violet-500/10"
        iconClassName="text-violet-500"
      />

      <FormWrapper
        form={form}
        onSubmit={handleSubmit}
        className="rounded-2xl border bg-card p-5 shadow-sm"
      >
        <OwnerIdentityCard
          ownerName={ownerName}
          ownerEmail={ownerEmail}
          initials={initials}
        />

        <OwnerDetailsFields control={control} />

        <OwnerNotes />

        <OwnerFormActions
          isSubmitting={isSubmitting}
          isDirty={isDirty}
          onReset={() => reset()}
        />
      </FormWrapper>
    </div>
  );
}

OwnerDetailsForm.displayName = 'OwnerDetailsForm';
