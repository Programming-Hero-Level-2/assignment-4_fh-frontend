'use client';

import { LoadingButton } from '@/components/shared/LoadingButton';
import { FormWrapper, TextInputField } from '@/components/shared/form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { zodResolver } from '@hookform/resolvers/zod';
import { BriefcaseBusiness, Mail, Phone, User } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import {
  ownerDetailsDefaultValues,
  OwnerDetailsFormValues,
  ownerDetailsSchema,
} from './profile.schemas';
import { ProviderSectionHeader } from './ProviderSectionHeader';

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

  const initials = ownerName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-500 text-lg font-black text-white shadow-md">
            {initials}
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-foreground">{ownerName}</p>
            <p className="text-sm text-muted-foreground">{ownerEmail}</p>
            <Badge variant="outline" className="text-[10px]">
              {jobTitle}
            </Badge>
          </div>
        </div>

        <Separator className="my-5" />

        <div className="grid gap-4 md:grid-cols-2">
          <TextInputField
            control={control}
            name="ownerName"
            label="Full Name"
            placeholder="Enter owner full name"
            inputClassName="h-11 rounded-xl"
            className="md:col-span-2"
          />
          <TextInputField
            control={control}
            name="ownerEmail"
            label="Email Address"
            type="email"
            placeholder="owner@example.com"
            inputClassName="h-11 rounded-xl"
          />
          <TextInputField
            control={control}
            name="ownerPhone"
            label="Phone Number"
            placeholder="+1-555-0103"
            inputClassName="h-11 rounded-xl"
          />
          <TextInputField
            control={control}
            name="jobTitle"
            label="Job Title"
            placeholder="Restaurant Partner"
            inputClassName="h-11 rounded-xl"
            className="md:col-span-2"
          />
        </div>

        <div className="mt-5 grid gap-3 rounded-2xl border bg-muted/30 p-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-violet-500" />
            Primary owner email is used for account recovery.
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-violet-500" />
            Keep the phone number active for urgent order issues.
          </div>
          <div className="flex items-center gap-2">
            <BriefcaseBusiness className="h-4 w-4 text-violet-500" />
            Job title helps your team identify the main contact.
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
            loadingText="Saving..."
            className="rounded-xl bg-violet-600 px-6 text-white hover:bg-violet-700"
          >
            Save Owner Details
          </LoadingButton>
        </div>
      </FormWrapper>
    </div>
  );
}

OwnerDetailsForm.displayName = 'OwnerDetailsForm';
