import { z } from 'zod';

export type ApiEnvelope<T> = {
  code?: number;
  success?: boolean;
  message?: string;
  data?: T;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  phone?: string | null;
  address?: string | null;
  createdAt: string;
  orders: number;
  reviews: number;
  // [key: string]: unknown;
};

const optionalTextField = z
  .union([z.string().trim(), z.literal('')])
  .optional()
  .transform((value) => (value ? value : undefined));

const optionalEmailField = z
  .union([z.string().trim().email('Invalid email address'), z.literal('')])
  .optional()
  .transform((value) => (value ? value : undefined));

const optionalAvatarField = z
  .union([z.string().trim().url('Avatar must be a valid URL'), z.literal('')])
  .optional()
  .transform((value) => (value ? value : undefined));

export const profileCreateSchema = z.object({
  name: optionalTextField,
  email: optionalEmailField,
  avatar: optionalAvatarField,
  phone: optionalTextField,
  address: optionalTextField,
});

export const profileUpdateSchema = profileCreateSchema.refine(
  (values) => Object.values(values).some((value) => value !== undefined),
  {
    message: 'Provide at least one field to update',
  },
);

export const profilePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .trim()
      .min(1, 'Current password is required')
      .min(6, 'Password must be at least 6 characters'),
    newPassword: z
      .string()
      .trim()
      .min(1, 'New password is required')
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().trim().min(1, 'Please confirm your password'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ProfileFormValues = z.input<typeof profileCreateSchema>;
export type ProfilePasswordFormValues = z.infer<typeof profilePasswordSchema>;

export type CreateProfilePayload = z.infer<typeof profileCreateSchema>;

export type UpdateProfilePayload = z.infer<typeof profileUpdateSchema>;
