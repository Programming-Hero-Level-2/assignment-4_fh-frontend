'use client';

import { LoadingButton } from '@/components/shared/LoadingButton';
import { AppModal } from '@/components/shared/AppModal';
import { FormWrapper } from '@/components/shared/form';
import { Button } from '@/components/ui/button';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createProvider } from '@/services/provider';
import {
  restaurantProfileSchema,
  RestaurantProfileFormInput,
} from './profile.schemas';
import {
  defaultProfileFormValues,
  restaurantTagOptions,
  SelectOption,
} from './profile.constants';
import { fetchActiveCuisineOptions, toProviderPayload } from './profile.api';
import { ProviderCreateFormFields } from './ProviderCreateFormFields';

interface ProviderCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ProviderCreateModal({
  open,
  onClose,
  onSuccess,
}: ProviderCreateModalProps) {
  const [cuisineOptions, setCuisineOptions] = useState<SelectOption[]>([]);
  const [isCuisinesLoading, setIsCuisinesLoading] = useState(false);

  const form = useForm<RestaurantProfileFormInput>({
    resolver: zodResolver(restaurantProfileSchema),
    defaultValues: defaultProfileFormValues,
    mode: 'onBlur',
  });

  const {
    reset,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (!open) return;

    const loadCuisines = async () => {
      try {
        setIsCuisinesLoading(true);
        setCuisineOptions(await fetchActiveCuisineOptions());
      } catch {
        toast.error('Failed to load cuisines. Please try again.');
      } finally {
        setIsCuisinesLoading(false);
      }
    };

    loadCuisines();
  }, [open]);

  const handleSubmit = async (data: RestaurantProfileFormInput) => {
    try {
      await createProvider({
        ...toProviderPayload(data),
        isFeatured: false,
      });

      toast.success('Provider profile created successfully.');
      reset(defaultProfileFormValues);

      if (onSuccess) {
        onSuccess();
        return;
      }

      onClose();
    } catch (error) {
      console.error(error);
      toast.error('Provider profile creation failed. Please try again.');
    }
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
        <ProviderCreateFormFields
          cuisineOptions={cuisineOptions}
          tagOptions={restaurantTagOptions}
          isCuisinesLoading={isCuisinesLoading}
        />
      </FormWrapper>
    </AppModal>
  );
}

ProviderCreateModal.displayName = 'ProviderCreateModal';
