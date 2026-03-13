'use client';

import { AppModal } from '@/components/shared/AppModal';
import { ImageUploadField } from '@/components/shared/form';
import { Button } from '@/components/ui/button';
import { useFormContext } from 'react-hook-form';
import { RestaurantProfileFormInput } from './profile.schemas';

interface ProviderMediaUploadModalsProps {
  coverOpen: boolean;
  logoOpen: boolean;
  onCloseCover: () => void;
  onCloseLogo: () => void;
}

export function ProviderMediaUploadModals({
  coverOpen,
  logoOpen,
  onCloseCover,
  onCloseLogo,
}: ProviderMediaUploadModalsProps) {
  const { control } = useFormContext<RestaurantProfileFormInput>();
  return (
    <>
      <AppModal
        open={coverOpen}
        onClose={onCloseCover}
        title="Update banner image"
        description="Upload a wide cover image for your restaurant header."
        className="sm:max-w-xl"
        footer={<Button onClick={onCloseCover}>Done</Button>}
      >
        <ImageUploadField
          control={control}
          name="cover"
          label="Banner"
          description="Recommended: landscape image with clear branding."
          previewClassName="h-52 w-full"
        />
      </AppModal>

      <AppModal
        open={logoOpen}
        onClose={onCloseLogo}
        title="Update restaurant logo"
        description="Upload a square logo used across your restaurant profile."
        className="sm:max-w-md"
        footer={<Button onClick={onCloseLogo}>Done</Button>}
      >
        <ImageUploadField
          control={control}
          name="logo"
          label="Logo"
          description="Recommended: square image with transparent or clean background."
          previewClassName="h-56 w-full"
        />
      </AppModal>
    </>
  );
}

ProviderMediaUploadModals.displayName = 'ProviderMediaUploadModals';
