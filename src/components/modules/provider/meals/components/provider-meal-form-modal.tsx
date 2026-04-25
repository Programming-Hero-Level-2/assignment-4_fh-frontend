'use client';

import { AppModal } from '@/components/shared/AppModal';
import {
  FormWrapper,
  SelectField,
  SwitchField,
  TextInputField,
  TextareaField,
} from '@/components/shared/form';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Flame, Leaf } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import type { MealCategoryOption, MealFormValues } from '../lib/types';

type ProviderMealFormModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: MealFormValues) => Promise<void>;
  defaultValues?: Partial<MealFormValues>;
  mode: 'create' | 'edit';
  categoryOptions: MealCategoryOption[];
};

export function ProviderMealFormModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  mode,
  categoryOptions,
}: ProviderMealFormModalProps) {
  const form = useForm<MealFormValues>({
    defaultValues: {
      name: '',
      description: '',
      price: '',
      category: '',
      preparationTime: '',
      discount: '',
      discountType: 'NONE',
      isVeg: false,
      isBestSeller: false,
      ...defaultValues,
    },
  });

  const {
    setValue,
    reset,
    control,
    formState: { isSubmitting, isDirty },
  } = form;

  function handleClose() {
    reset();
    onClose();
  }

  async function handleFormSubmit(values: MealFormValues) {
    await onSubmit(values);
    reset();
  }

  return (
    <AppModal
      open={open}
      onClose={handleClose}
      title={mode === 'create' ? 'Add New Meal' : 'Edit Meal'}
      className="max-w-lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="rounded-lg"
          >
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="meal-form"
            disabled={isSubmitting || !isDirty}
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding...' : 'Saving...'}
            className="rounded-lg bg-primary text-white"
          >
            {mode === 'create' ? 'Add Meal' : 'Save Changes'}
          </LoadingButton>
        </>
      }
    >
      <FormWrapper
        form={form}
        onSubmit={handleFormSubmit}
        id="meal-form"
        className="space-y-4 pt-1"
      >
        <TextInputField
          control={control}
          name="name"
          label="Meal Name"
          placeholder="e.g. Classic Cheeseburger"
          inputClassName="rounded-lg"
          rules={{
            required: 'Name is required',
            minLength: { value: 2, message: 'At least 2 characters' },
          }}
        />

        <TextareaField
          control={control}
          name="description"
          label="Description"
          placeholder="Describe your meal..."
          rows={3}
          textareaClassName="resize-none rounded-lg"
          rules={{
            required: 'Description is required',
            minLength: { value: 10, message: 'At least 10 characters' },
          }}
        />

        <SelectField<MealFormValues>
          name="category"
          label="Category"
          placeholder="Select category"
          triggerClassName="w-full rounded-lg"
          rules={{ required: 'Category is required' }}
          options={categoryOptions.map((category) => ({
            label: category.name,
            value: category.name,
          }))}
        />

        <div className="grid grid-cols-2 gap-3">
          <TextInputField
            control={control}
            name="price"
            label="Price ($)"
            type="number"
            placeholder="9.99"
            inputClassName="rounded-lg"
            rules={{
              required: 'Price is required',
              validate: (value) =>
                parseFloat(value as string) > 0 ||
                'Price must be greater than 0',
            }}
          />
          <TextInputField
            control={control}
            name="preparationTime"
            label="Prep Time"
            placeholder="e.g. 15-20 min"
            inputClassName="rounded-lg"
            rules={{ required: 'Prep time is required' }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <TextInputField
            control={control}
            name="discount"
            label="Discount (optional)"
            type="number"
            placeholder="e.g. 10"
            inputClassName="rounded-lg"
            rules={{
              validate: (value) => {
                if (!value) {
                  return true;
                }

                return (
                  parseFloat(value as string) >= 0 ||
                  'Discount must be a non-negative number'
                );
              },
            }}
          />

          <SelectField<MealFormValues>
            name="discountType"
            label="Discount Type"
            placeholder="Select type"
            triggerClassName="w-full rounded-lg"
            className="w-full"
            options={[
              { label: 'None', value: 'NONE' },
              { label: 'Percentage (%)', value: 'PERCENTAGE' },
              { label: 'Fixed ($)', value: 'FIXED' },
            ]}
          />
        </div>
        <div className="flex gap-6 pt-1">
          <div className="flex items-center">
            <SwitchField<MealFormValues>
              name="isVeg"
              switchClassName="data-[state=checked]:bg-green-500"
            />
            <Label
              htmlFor="isVeg"
              className="flex cursor-pointer items-center gap-1"
            >
              <Leaf className="h-3.5 w-3.5 text-green-500" /> Vegetarian
            </Label>
          </div>

          <div className="flex items-center">
            <SwitchField<MealFormValues>
              name="isBestSeller"
              switchClassName="data-[state=checked]:bg-orange-500"
            />
            <Label
              htmlFor="isBestSeller"
              className="flex cursor-pointer items-center gap-1"
            >
              <Flame className="h-3.5 w-3.5 text-orange-500" /> Best Seller
            </Label>
          </div>
        </div>
      </FormWrapper>
    </AppModal>
  );
}

ProviderMealFormModal.displayName = 'ProviderMealFormModal';
