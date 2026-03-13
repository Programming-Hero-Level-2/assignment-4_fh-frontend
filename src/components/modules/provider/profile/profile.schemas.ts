import z from 'zod';

const requiredText = (label: string, min = 2) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .min(min, `${label} must be at least ${min} characters`);

const optionalText = z.literal('').or(z.string().trim());
const optionalEmail = z
  .literal('')
  .or(z.string().trim().email('Invalid email'));
const optionalPhone = z
  .literal('')
  .or(z.string().trim().min(7, 'Phone number must be at least 7 characters'));

export const restaurantProfileSchema = z
  .object({
    name: requiredText('Restaurant name', 3),
    businessEmail: optionalEmail,
    phone: optionalPhone,
    bio: z
      .literal('')
      .or(z.string().trim().max(300, 'Bio must be 300 characters or fewer')),
    address: requiredText('Address', 5),
    logo: optionalText,
    cover: optionalText,
    openingHours: z.string().min(1, 'Opening time is required'),
    closingHours: z.string().min(1, 'Closing time is required'),
    isOpen: z.boolean(),
    deliveryFee: z
      .string()
      .trim()
      .min(1, 'Delivery fee is required')
      .refine(
        (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
        'Delivery fee cannot be negative',
      ),
    deliveryTime: z
      .string()
      .trim()
      .min(1, 'Delivery time is required')
      .refine(
        (value) => !Number.isNaN(Number(value)) && Number(value) > 0,
        'Delivery time must be at least 1 minute',
      ),
    minimumOrderAmount: z
      .string()
      .trim()
      .min(1, 'Minimum order amount is required')
      .refine(
        (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
        'Minimum order amount cannot be negative',
      ),
    cuisineIds: z.array(z.string()).min(1, 'Select at least one cuisine'),
    tags: z.array(z.string()).default([]),
  })
  .refine((value) => value.openingHours < value.closingHours, {
    message: 'Closing time must be later than opening time',
    path: ['closingHours'],
  });

export type RestaurantProfileFormValues = z.infer<
  typeof restaurantProfileSchema
>;
export type RestaurantProfileFormInput = z.input<
  typeof restaurantProfileSchema
>;

export const ownerDetailsSchema = z.object({
  ownerName: requiredText('Owner name', 3),
  ownerEmail: z.string().trim().email('Invalid email address'),
  ownerPhone: z
    .string()
    .trim()
    .min(7, 'Phone number must be at least 7 characters'),
  jobTitle: z
    .literal('')
    .or(z.string().trim().min(2, 'Job title must be at least 2 characters')),
});

export type OwnerDetailsFormValues = z.infer<typeof ownerDetailsSchema>;

export const changePasswordSchema = z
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

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export const restaurantProfileDefaultValues: RestaurantProfileFormInput = {
  name: 'The Burger Co.',
  businessEmail: 'hello@burgerco.com',
  phone: '+1-555-0103',
  bio: 'We craft smash burgers with premium ingredients, house-made sauces, and quick delivery across downtown.',
  address: '123 Main St, Downtown, New York',
  logo: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop',
  cover:
    'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&h=400&fit=crop',
  openingHours: '10:00',
  closingHours: '22:00',
  isOpen: true,
  deliveryFee: '1.99',
  deliveryTime: '30',
  minimumOrderAmount: '10',
  cuisineIds: ['1', '10'],
  tags: ['Popular', 'Fast Delivery', 'Best Seller'],
};

export const ownerDetailsDefaultValues: OwnerDetailsFormValues = {
  ownerName: 'Carol White',
  ownerEmail: 'carol@example.com',
  ownerPhone: '+1-555-0103',
  jobTitle: 'Restaurant Partner',
};
