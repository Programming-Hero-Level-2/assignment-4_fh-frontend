'use client';

import z from 'zod';
import { Control } from 'react-hook-form';
import {
  TextField,
  TextInputField,
  TextareaField,
} from '@/components/shared/form';

const requiredText = (label: string, min = 2) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .min(min, `${label} must be at least ${min} characters`);

export const addressFormSchema = z.object({
  fullName: requiredText('Full name', 3),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().min(7, 'Phone number must be at least 7 characters'),
  address: requiredText('Address', 5),
  note: z
    .literal('')
    .or(z.string().trim().max(300, 'Note must be 300 characters or fewer')),
});

export type AddressFormValues = z.infer<typeof addressFormSchema>;

type AddressFieldsProps = {
  control: Control<AddressFormValues>;
  className?: string;
};

export function AddressFields({ control, className }: AddressFieldsProps) {
  return (
    <div className={className ?? 'grid gap-4'}>
      <TextField
        name="fullName"
        label="Full Name"
        placeholder="Enter full name"
        inputClassName="h-10 rounded-xl"
      />
      <TextInputField
        control={control}
        name="email"
        label="Email"
        placeholder="you@example.com"
        inputClassName="h-10 rounded-xl"
        rules={{ required: 'Email is required' }}
      />
      <TextInputField
        control={control}
        name="phone"
        label="Phone"
        placeholder="+1 555 000 0000"
        inputClassName="h-10 rounded-xl"
        rules={{ required: 'Phone is required' }}
      />
      <TextareaField
        name="address"
        label="Address"
        placeholder="Street, area, city"
        rows={3}
        textareaClassName="rounded-xl resize-none"
        className="col-span-2"
        rules={{ required: 'Address is required' }}
      />
      <TextareaField
        name="note"
        label="Note"
        placeholder="Apartment, landmark, delivery instructions"
        rows={3}
        textareaClassName="rounded-xl resize-none"
        className="col-span-2"
      />
    </div>
  );
}
