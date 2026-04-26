'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  FormWrapper,
  TextField,
  TextareaField,
} from '@/components/shared/form';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  profileCreateSchema,
  profileUpdateSchema,
  type ProfileFormValues,
} from '@/types/profile';
import { createProfile, updateProfile } from '@/services/profile';

type EditProfileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultValues: ProfileFormValues;
  profileId?: string;
  onSaved: (data: ProfileFormValues) => void;
};

export function EditProfileDialog({
  open,
  onOpenChange,
  defaultValues,
  profileId,
  onSaved,
}: EditProfileDialogProps) {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileCreateSchema),
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      form.reset(defaultValues);
    }
  }, [open, defaultValues, form]);

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      const payload = {
        name: data.name,
        email: data.email,
        avatar: data.avatar,
        phone: data.phone,
        address: data.address,
      };

      const parsedPayload = profileId
        ? profileUpdateSchema.parse(payload)
        : profileCreateSchema.parse(payload);

      const response = profileId
        ? await updateProfile(parsedPayload)
        : await createProfile(parsedPayload);

      const nextProfile: ProfileFormValues = {
        name: response.name || data.name,
        email: response.email || data.email,
        avatar: response.avatar ?? data.avatar,
        phone: response.phone ?? data.phone,
        address: response.address ?? data.address,
      };

      onSaved(nextProfile);
      toast.success('Profile updated successfully!');
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save profile:', error);
      toast.error('Failed to save profile. Please try again.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        <FormWrapper
          form={form}
          onSubmit={onSubmit}
          id="edit-profile-form"
          className="space-y-4 py-2"
        >
          <div className="grid grid-cols-2 gap-4">
            <TextField
              name="name"
              label="Name"
              inputClassName="h-10 rounded-xl"
              className="col-span-2"
            />
            <TextField
              name="email"
              label="Email"
              type="email"
              inputClassName="h-10 rounded-xl"
            />

            <TextField
              name="phone"
              label="Phone"
              placeholder="Your phone Number"
              inputClassName="h-10 rounded-xl"
            />
            <TextareaField
              name="address"
              label="Address"
              placeholder="Your address"
              rows={2}
              textareaClassName="rounded-xl resize-none"
              className="col-span-2"
            />
          </div>
        </FormWrapper>
        <DialogFooter>
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="edit-profile-form"
            loading={form.formState.isSubmitting}
            loadingText="Saving..."
            className="bg-primary hover:bg-primary/90 text-white rounded-xl"
          >
            Save Changes
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
