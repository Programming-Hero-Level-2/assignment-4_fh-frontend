import { LoadingButton } from '@/components/shared/LoadingButton';
import {
  MultiSelectField,
  SwitchField,
  TextareaField,
} from '@/components/shared/form';
import { TextField } from '@/components/shared/form/TextField';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Clock3 } from 'lucide-react';
import { memo } from 'react';
import { SelectOption } from './profile.constants';

type ProfileDetailsSectionProps = {
  isCuisinesLoading: boolean;
  isProfileLoading: boolean;
  cuisineOptions: SelectOption[];
  tagOptions: SelectOption[];
};

export const ProfileDetailsSection = memo(function ProfileDetailsSection({
  isCuisinesLoading,
  isProfileLoading,
  cuisineOptions,
  tagOptions,
}: ProfileDetailsSectionProps) {
  return (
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
          placeholder={
            isCuisinesLoading
              ? 'Loading cuisines...'
              : 'Select restaurant cuisines'
          }
          options={cuisineOptions}
          disabled={isCuisinesLoading || isProfileLoading}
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
  );
});

type HoursAndDeliverySectionProps = {
  className?: string;
};

export const HoursAndDeliverySection = memo(function HoursAndDeliverySection({
  className,
}: HoursAndDeliverySectionProps) {
  return (
    <div className={className ?? 'space-y-4'}>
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
  );
});

export const AvailabilitySection = memo(function AvailabilitySection() {
  return (
    <div className="space-y-4">
      <SwitchField
        name="isOpen"
        label="Restaurant is currently open"
        description="Toggle whether customers can place new orders."
        switchClassName="data-[state=checked]:bg-primary"
      />
    </div>
  );
});

type FormActionsProps = {
  isSubmitting: boolean;
  isDirty: boolean;
  isProfileLoading: boolean;
  onReset: () => void;
};

export const ProfileFormActions = memo(function ProfileFormActions({
  isSubmitting,
  isDirty,
  isProfileLoading,
  onReset,
}: FormActionsProps) {
  return (
    <div className="flex justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        className="rounded-xl cursor-pointer"
        disabled={isSubmitting || !isDirty}
        onClick={onReset}
      >
        Reset
      </Button>
      <LoadingButton
        type="submit"
        loading={isSubmitting}
        disabled={isSubmitting || !isDirty || isProfileLoading}
        loadingText="Saving..."
        className="rounded-xl bg-primary px-6 text-white hover:bg-primary/90"
      >
        Save Restaurant Details
      </LoadingButton>
    </div>
  );
});

type ProfileFormBodyProps = {
  isCuisinesLoading: boolean;
  isProfileLoading: boolean;
  cuisineOptions: SelectOption[];
  tagOptions: SelectOption[];
  isSubmitting: boolean;
  isDirty: boolean;
  onReset: () => void;
};

export const ProfileFormBody = memo(function ProfileFormBody({
  isCuisinesLoading,
  isProfileLoading,
  cuisineOptions,
  tagOptions,
  isSubmitting,
  isDirty,
  onReset,
}: ProfileFormBodyProps) {
  return (
    <div className="space-y-5">
      <ProfileDetailsSection
        isCuisinesLoading={isCuisinesLoading}
        isProfileLoading={isProfileLoading}
        cuisineOptions={cuisineOptions}
        tagOptions={tagOptions}
      />

      <Separator />

      <HoursAndDeliverySection />

      <Separator />

      <AvailabilitySection />

      <ProfileFormActions
        isSubmitting={isSubmitting}
        isDirty={isDirty}
        isProfileLoading={isProfileLoading}
        onReset={onReset}
      />
    </div>
  );
});
