import { getProvider } from '@/services/provider';
import { useEffect, useState } from 'react';
import { UseFormReset } from 'react-hook-form';
import { toast } from 'sonner';
import { SelectOption } from '../profile.constants';
import { mapProviderToFormValues } from '../profile.form-utils';
import { RestaurantProfileFormInput } from '../profile.schemas';
import { fetchActiveCuisineOptions } from '../profile.api';

const fetchProfileBootstrapData = async () =>
  Promise.allSettled([getProvider(), fetchActiveCuisineOptions()]);

type UseRestaurantProfileDataParams = {
  reset: UseFormReset<RestaurantProfileFormInput>;
};

type UseRestaurantProfileDataResult = {
  providerId: string | null;
  providerCreatedAt: string;
  isProfileLoading: boolean;
  isCuisinesLoading: boolean;
  cuisineOptions: SelectOption[];
};

export const useRestaurantProfileData = ({
  reset,
}: UseRestaurantProfileDataParams): UseRestaurantProfileDataResult => {
  const [providerId, setProviderId] = useState<string | null>(null);
  const [providerCreatedAt, setProviderCreatedAt] = useState<string>('');
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [isCuisinesLoading, setIsCuisinesLoading] = useState(false);
  const [cuisineOptions, setCuisineOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    let isMounted = true;

    const bootstrapProfile = async () => {
      setIsProfileLoading(true);
      setIsCuisinesLoading(true);

      try {
        const [providerResult, cuisinesResult] =
          await fetchProfileBootstrapData();

        if (!isMounted) return;

        if (providerResult.status === 'fulfilled') {
          const provider = providerResult.value;

          if (!provider?.id) {
            toast.error('Provider profile not found.');
          } else {
            setProviderId(provider.id);
            setProviderCreatedAt(provider.createdAt ?? '');
            reset(mapProviderToFormValues(provider));
          }
        } else {
          console.error(providerResult.reason);
          toast.error('Failed to load provider profile.');
        }

        if (cuisinesResult.status === 'fulfilled') {
          setCuisineOptions(cuisinesResult.value);
        } else {
          console.error(cuisinesResult.reason);
          toast.error('Failed to load cuisines.');
        }
      } finally {
        if (!isMounted) return;
        setIsProfileLoading(false);
        setIsCuisinesLoading(false);
      }
    };

    void bootstrapProfile();

    return () => {
      isMounted = false;
    };
  }, [reset]);

  return {
    providerId,
    providerCreatedAt,
    isProfileLoading,
    isCuisinesLoading,
    cuisineOptions,
  };
};
