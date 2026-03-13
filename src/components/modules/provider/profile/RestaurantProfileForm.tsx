'use client';

import { LoadingButton } from '@/components/shared/LoadingButton';
import {
  FormWrapper,
  MultiSelectField,
  SwitchField,
  TextareaField,
} from '@/components/shared/form';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { categories } from '@/data/mock-data';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clock3, Store } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import {
  restaurantProfileDefaultValues,
  RestaurantProfileFormInput,
  restaurantProfileSchema,
} from './profile.schemas';
import { ProviderMediaUploadModals } from './ProviderMediaUploadModals';
import { ProviderOpenCloseToggleModal } from './ProviderOpenCloseToggleModal';
import { TextField } from '@/components/shared/form/TextField';
import { ProviderRestaurantBanner } from './ProviderRestaurantBanner';
import { ProviderRestaurantStats } from './ProviderRestaurantStats';
import { ProviderSectionHeader } from './ProviderSectionHeader';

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

export function RestaurantProfileForm() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [pendingOpenState, setPendingOpenState] = useState<boolean | null>(
    null,
  );

  const form = useForm<RestaurantProfileFormInput>({
    resolver: zodResolver(restaurantProfileSchema),
    defaultValues: restaurantProfileDefaultValues,
    mode: 'onBlur',
  });

  const {
    control,
    reset,
    setValue,
    formState: { isSubmitting, isDirty },
  } = form;

  const restaurantName = useWatch({ control, name: 'name' }) || 'Restaurant';
  const isOpen = useWatch({ control, name: 'isOpen' }) ?? true;
  const logo = useWatch({ control, name: 'logo' }) || '';
  const cover = useWatch({ control, name: 'cover' }) || '';
  const cuisineIds = useWatch({ control, name: 'cuisineIds' });
  const tags = useWatch({ control, name: 'tags' });

  const cuisineLabels = useMemo(() => {
    const selectedCuisineIds = cuisineIds ?? [];

    return cuisineOptions
      .filter((option) => selectedCuisineIds.includes(option.value))
      .map((option) => option.label);
  }, [cuisineIds]);

  const tagLabels = useMemo(() => {
    const selectedTags = tags ?? [];

    return tagOptions
      .filter((option) => selectedTags.includes(option.value))
      .map((option) => option.label);
  }, [tags]);

  const initials = restaurantName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const requestStatusChange = (nextValue: boolean) => {
    setPendingOpenState(nextValue);
    setConfirmOpen(true);
  };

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

  const handleSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    toast.success('Restaurant profile updated successfully.');
  };

  return (
    <>
      <div className="space-y-4">
        <ProviderSectionHeader
          title="Restaurant Details"
          description="Complete all profile fields used during provider setup."
          icon={Store}
        />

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
            <ProviderRestaurantStats />

            <div className="space-y-4">
              <TextField
                name="name"
                label="Restaurant Name"
                placeholder="Enter restaurant name"
                inputClassName="h-11 rounded-xl"
              />
              <div className="grid gap-4 md:grid-cols-2">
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
              </div>
              <TextField
                name="address"
                label="Address"
                placeholder="123 Main St, Downtown, New York"
                inputClassName="h-11 rounded-xl"
              />
              <TextareaField
                name="bio"
                label="Restaurant Bio"
                placeholder="Tell customers what makes your restaurant special"
                rows={4}
                textareaClassName="resize-none rounded-xl"
              />

              <div className="space-y-4">
                <MultiSelectField
                  name="cuisineIds"
                  label="Cuisines"
                  placeholder="Select restaurant cuisines"
                  options={cuisineOptions}
                />
                <MultiSelectField
                  name="tags"
                  label="Tags"
                  placeholder="Select restaurant tags"
                  description="Tags help highlight your restaurant style and selling points."
                  options={tagOptions}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Clock3 className="h-4 w-4 text-primary" />
                Hours & delivery
              </div>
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
                  inputClassName="h-11 rounded-xl"
                  className="md:col-span-2"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <SwitchField
                name="isOpen"
                label="Restaurant is currently open"
                description="Toggle whether customers can place new orders."
                manual
                onCheckedChange={requestStatusChange}
                switchClassName="data-[state=checked]:bg-primary"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl cursor-pointer"
                disabled={isSubmitting || !isDirty}
                onClick={() => reset()}
              >
                Reset
              </Button>
              <LoadingButton
                type="submit"
                loading={isSubmitting}
                disabled={isSubmitting || !isDirty}
                loadingText="Saving..."
                className="rounded-xl bg-primary px-6 text-white hover:bg-primary/90"
              >
                Save Restaurant Details
              </LoadingButton>
            </div>
          </div>
          <ProviderMediaUploadModals
            coverOpen={coverModalOpen}
            logoOpen={logoModalOpen}
            onCloseCover={() => setCoverModalOpen(false)}
            onCloseLogo={() => setLogoModalOpen(false)}
          />
        </FormWrapper>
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
