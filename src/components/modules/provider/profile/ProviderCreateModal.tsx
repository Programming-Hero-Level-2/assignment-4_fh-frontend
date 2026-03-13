'use client';

import { LoadingButton } from '@/components/shared/LoadingButton';
import { AppModal } from '@/components/shared/AppModal';
import {
  FormWrapper,
  MultiSelectField,
  TextareaField,
  TextField,
} from '@/components/shared/form';
import { Button } from '@/components/ui/button';
import { categories } from '@/data/mock-data';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  restaurantProfileSchema,
  RestaurantProfileFormInput,
} from './profile.schemas';

interface ProviderCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const cuisineOptions = categories.map((category) => ({
  label: category.name,
  value: category.id,
}));

const tagOptions = [
  'Popular',
  'Fast Delivery',
  'Best Seller',
  'Family Friendly',
  'Late Night',
  'Budget Friendly',
  'Healthy',
  'Signature Items',
].map((tag) => ({
  label: tag,
  value: tag,
}));

const defaultValues: RestaurantProfileFormInput = {
  name: '',
  businessEmail: '',
  phone: '',
  bio: '',
  address: '',
  logo: '',
  cover: '',
  openingHours: '',
  closingHours: '',
  isOpen: true,
  deliveryFee: '',
  deliveryTime: '30',
  minimumOrderAmount: '1',
  cuisineIds: [],
  tags: [],
};

export function ProviderCreateModal({
  open,
  onClose,
  onSuccess,
}: ProviderCreateModalProps) {
  const form = useForm<RestaurantProfileFormInput>({
    resolver: zodResolver(restaurantProfileSchema),
    defaultValues,
    mode: 'onBlur',
  });

  const {
    reset,
    formState: { isSubmitting },
  } = form;

  const handleSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    toast.success('Provider profile draft created (testing).');
    reset(defaultValues);

    if (onSuccess) {
      onSuccess();
      return;
    }

    onClose();
  };

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title="Create Provider Profile"
      description="Testing modal for first-time provider profile setup."
      className="sm:max-w-3xl"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="provider-create-form"
            loading={isSubmitting}
            loadingText="Creating..."
          >
            Create Provider Profile
          </LoadingButton>
        </>
      }
    >
      <FormWrapper
        form={form}
        onSubmit={handleSubmit}
        id="provider-create-form"
        className="space-y-4"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            name="name"
            label="Restaurant Name"
            placeholder="Enter restaurant name"
            inputClassName="h-11 rounded-xl"
            className="md:col-span-2"
          />
          <TextField
            name="businessEmail"
            label="Business Email"
            type="email"
            placeholder="restaurant@example.com"
            inputClassName="h-11 rounded-xl"
          />
          <TextField
            name="phone"
            label="Business Phone"
            placeholder="+1-555-0103"
            inputClassName="h-11 rounded-xl"
          />
          <TextField
            name="address"
            label="Address"
            placeholder="123 Main St, Downtown"
            inputClassName="h-11 rounded-xl"
            className="md:col-span-2"
          />
        </div>

        <TextareaField
          name="bio"
          label="Restaurant Bio"
          placeholder="Tell customers what makes your restaurant special"
          rows={3}
          textareaClassName="resize-none rounded-xl"
        />

        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            name="openingHours"
            label="Opening Time"
            type="time"
            inputClassName="h-11 rounded-xl"
          />
          <TextField
            name="closingHours"
            label="Closing Time"
            type="time"
            inputClassName="h-11 rounded-xl"
          />
          <TextField
            name="deliveryTime"
            label="Delivery Time (min)"
            type="number"
            inputClassName="h-11 rounded-xl"
          />
          <TextField
            name="minimumOrderAmount"
            label="Minimum Order ($)"
            type="number"
            inputClassName="h-11 rounded-xl"
          />
          <TextField
            name="deliveryFee"
            label="Delivery Fee ($)"
            type="number"
            placeholder="e.g. 1.99"
            inputClassName="h-11 rounded-xl"
            className="md:col-span-2"
          />
        </div>

        <MultiSelectField
          name="cuisineIds"
          label="Cuisines"
          placeholder="Select cuisines"
          options={cuisineOptions}
        />
        <MultiSelectField
          name="tags"
          label="Tags"
          placeholder="Select tags"
          options={tagOptions}
        />
      </FormWrapper>
    </AppModal>
  );
}

ProviderCreateModal.displayName = 'ProviderCreateModal';
