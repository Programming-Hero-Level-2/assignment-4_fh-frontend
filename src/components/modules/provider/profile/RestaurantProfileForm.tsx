'use client';

import { FormWrapper } from '@/components/shared/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Store } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import {
  RestaurantProfileFormInput,
  restaurantProfileSchema,
} from './profile.schemas';
import { useRestaurantProfileData } from './hooks/useRestaurantProfileData';
import {
  defaultProfileFormValues,
  restaurantTagOptions,
} from './profile.constants';
import { getRestaurantInitials, toSelectedLabels } from './profile.form-utils';
import { toProviderPayload } from './profile.api';
import { RestaurantProfileFormSkeleton } from './RestaurantProfileFormSkeleton';
import { ProviderRestaurantBanner } from './ProviderRestaurantBanner';
import { ProviderRestaurantStats } from './ProviderRestaurantStats';
import { ProviderSectionHeader } from './ProviderSectionHeader';
import { updateProvider } from '@/services/provider';

const ProfileFormBody = dynamic(() =>
  import('./RestaurantProfileSections').then(
    (module) => module.ProfileFormBody,
  ),
);

const ProviderMediaUploadModals = dynamic(
  () =>
    import('./ProviderMediaUploadModals').then(
      (module) => module.ProviderMediaUploadModals,
    ),
  { ssr: false },
);

const ProviderOpenCloseToggleModal = dynamic(
  () =>
    import('./ProviderOpenCloseToggleModal').then(
      (module) => module.ProviderOpenCloseToggleModal,
    ),
  { ssr: false },
);

export function RestaurantProfileForm() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [pendingOpenState, setPendingOpenState] = useState<boolean | null>(
    null,
  );

  const form = useForm<RestaurantProfileFormInput>({
    resolver: zodResolver(restaurantProfileSchema),
    defaultValues: defaultProfileFormValues,
    mode: 'onBlur',
  });

  const {
    control,
    reset,
    setValue,
    formState: { isSubmitting, isDirty },
  } = form;

  const {
    providerId,
    providerCreatedAt,
    isProfileLoading,
    isCuisinesLoading,
    cuisineOptions,
  } = useRestaurantProfileData({ reset });

  const restaurantName = useWatch({ control, name: 'name' }) || 'Restaurant';
  const isOpen = useWatch({ control, name: 'isOpen' }) ?? true;
  const logo = useWatch({ control, name: 'logo' }) || '';
  const cover = useWatch({ control, name: 'cover' }) || '';
  const cuisineIds = useWatch({ control, name: 'cuisineIds' });
  const tags = useWatch({ control, name: 'tags' });

  const cuisineLabels = useMemo(() => {
    return toSelectedLabels(cuisineIds, cuisineOptions);
  }, [cuisineIds, cuisineOptions]);

  const tagLabels = useMemo(() => {
    return toSelectedLabels(tags, restaurantTagOptions);
  }, [tags]);

  const initials = getRestaurantInitials(restaurantName);

  const confirmStatusChange = () => {
    if (pendingOpenState === null) return;

    setValue('isOpen', pendingOpenState, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    toast.success(
      pendingOpenState
        ? 'Restaurant is now open for new orders.'
        : 'Restaurant has been marked as closed.',
    );
    setConfirmOpen(false);
    setPendingOpenState(null);
  };

  const handleSubmit = async (data: RestaurantProfileFormInput) => {
    if (!providerId) {
      toast.error('Provider ID missing. Please refresh and try again.');
      return;
    }
    console.log('Submitting updated profile data:', data);
    try {
      await updateProvider(providerId, toProviderPayload(data));

      reset(data);
      toast.success('Restaurant profile updated successfully.');
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to update restaurant profile.',
      );
    }
  };

  return (
    <>
      <div className="space-y-4">
        <ProviderSectionHeader
          title="Restaurant Details"
          description="Complete all profile fields used during provider setup."
          icon={Store}
        />

        {isProfileLoading ? (
          <RestaurantProfileFormSkeleton />
        ) : (
          <FormWrapper
            form={form}
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-2xl border bg-card shadow-sm"
          >
            <ProviderRestaurantBanner
              cover={cover}
              logo={logo}
              restaurantName={restaurantName}
              initials={initials}
              isOpen={isOpen}
              cuisineLabels={cuisineLabels}
              tagLabels={tagLabels}
              onOpenCoverModal={() => setCoverModalOpen(true)}
              onOpenLogoModal={() => setLogoModalOpen(true)}
            />

            <div className="space-y-5 p-5">
              <ProviderRestaurantStats createdAt={providerCreatedAt} />

              <ProfileFormBody
                isCuisinesLoading={isCuisinesLoading}
                isProfileLoading={isProfileLoading}
                cuisineOptions={cuisineOptions}
                tagOptions={restaurantTagOptions}
                isSubmitting={isSubmitting}
                isDirty={isDirty}
                onReset={() => reset()}
              />
            </div>
            <ProviderMediaUploadModals
              coverOpen={coverModalOpen}
              logoOpen={logoModalOpen}
              onCloseCover={() => setCoverModalOpen(false)}
              onCloseLogo={() => setLogoModalOpen(false)}
            />
          </FormWrapper>
        )}
      </div>

      <ProviderOpenCloseToggleModal
        open={confirmOpen}
        pendingOpenState={pendingOpenState}
        onClose={() => {
          setConfirmOpen(false);
          setPendingOpenState(null);
        }}
        onConfirm={confirmStatusChange}
      />
    </>
  );
}

RestaurantProfileForm.displayName = 'RestaurantProfileForm';
