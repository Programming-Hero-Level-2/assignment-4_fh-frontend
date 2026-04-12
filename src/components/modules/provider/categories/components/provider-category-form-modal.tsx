'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  FormWrapper,
  TextInputField,
  TextareaField,
} from '@/components/shared/form';
import { LoadingButton } from '@/components/shared/LoadingButton';
import type { ProviderCategoryFormValues } from '../lib/types';

type ProviderCategoryFormModalProps = {
  open: boolean;
  mode: 'create' | 'edit';
  defaultValues?: Partial<ProviderCategoryFormValues>;
  onClose: () => void;
  onSubmit: (data: ProviderCategoryFormValues) => Promise<void>;
};

const emptyValues: ProviderCategoryFormValues = {
  name: '',
  description: '',
};

export function ProviderCategoryFormModal({
  open,
  mode,
  defaultValues,
  onClose,
  onSubmit,
}: ProviderCategoryFormModalProps) {
  const form = useForm<ProviderCategoryFormValues>({
    defaultValues: {
      ...emptyValues,
      ...defaultValues,
    },
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    form.reset({
      name: defaultValues?.name ?? '',
      description: defaultValues?.description ?? '',
    });
  }, [defaultValues, form, open]);

  const {
    control,
    formState: { isSubmitting },
  } = form;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add Category' : 'Edit Category'}
          </DialogTitle>
        </DialogHeader>
        <FormWrapper
          form={form}
          onSubmit={onSubmit}
          id="provider-category-form"
          className="space-y-4 py-2"
        >
          <div className="grid gap-3">
            <TextInputField
              control={control}
              name="name"
              label="Category Name"
              placeholder="e.g. Burgers"
              inputClassName="h-10 rounded-xl"
              rules={{
                required: 'Name is required',
                minLength: { value: 2, message: 'Min 2 characters' },
              }}
            />
          </div>

          <TextareaField
            control={control}
            name="description"
            label="Description"
            placeholder="Short description of this category..."
            rows={3}
            textareaClassName="resize-none rounded-xl"
          />
        </FormWrapper>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="provider-category-form"
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding...' : 'Saving...'}
            className="rounded-xl bg-primary text-white hover:bg-primary/90"
          >
            {mode === 'create' ? 'Add Category' : 'Save Changes'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
