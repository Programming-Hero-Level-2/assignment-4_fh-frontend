import {
  MultiSelectField,
  TextareaField,
  TextField,
} from '@/components/shared/form';
import { SelectOption } from './profile.constants';

type ProviderCreateFormFieldsProps = {
  cuisineOptions: SelectOption[];
  tagOptions: SelectOption[];
  isCuisinesLoading: boolean;
};

export function ProviderCreateFormFields({
  cuisineOptions,
  tagOptions,
  isCuisinesLoading,
}: ProviderCreateFormFieldsProps) {
  return (
    <>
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
        placeholder={
          isCuisinesLoading ? 'Loading cuisines...' : 'Select cuisines'
        }
        options={cuisineOptions}
        disabled={isCuisinesLoading}
      />
      <MultiSelectField
        name="tags"
        label="Tags"
        placeholder="Select tags"
        options={tagOptions}
      />
    </>
  );
}

ProviderCreateFormFields.displayName = 'ProviderCreateFormFields';
