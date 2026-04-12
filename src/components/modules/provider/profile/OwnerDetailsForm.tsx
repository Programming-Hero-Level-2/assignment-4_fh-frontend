'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { User } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { FormWrapper } from '@/components/shared/form';
import {
  ownerDetailsDefaultValues,
  OwnerDetailsFormValues,
  ownerDetailsSchema,
} from './profile.schemas';
import { ProviderSectionHeader } from './ProviderSectionHeader';
import { getInitials } from './profile.form-utils';
import {
  OwnerDetailsFields,
  OwnerFormActions,
  OwnerIdentityCard,
  OwnerNotes,
} from './OwnerDetailsSections';

export function OwnerDetailsForm() {
  const form = useForm<OwnerDetailsFormValues>({
    resolver: zodResolver(ownerDetailsSchema),
    defaultValues: ownerDetailsDefaultValues,
    mode: 'onBlur',
  });

  const {
    control,
    reset,
    formState: { isSubmitting },
  } = form;

  const ownerName = useWatch({ control, name: 'ownerName' }) || 'Owner';
  const ownerEmail = useWatch({ control, name: 'ownerEmail' }) || 'No email';
  const jobTitle =
    useWatch({ control, name: 'jobTitle' }) || 'Restaurant Owner';

  const initials = getInitials(ownerName);

  const handleSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    toast.success('Owner details updated successfully.');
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
          jobTitle={jobTitle}
          initials={initials}
        />

        <OwnerDetailsFields control={control} />

        <OwnerNotes />

        <OwnerFormActions
          isSubmitting={isSubmitting}
          isDirty={form.formState.isDirty}
          onReset={() => reset()}
        />
      </FormWrapper>
    </div>
  );
}

OwnerDetailsForm.displayName = 'OwnerDetailsForm';
