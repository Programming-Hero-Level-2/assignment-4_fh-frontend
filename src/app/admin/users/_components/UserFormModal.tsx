'use client';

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
  SelectField,
  TextInputField,
} from '@/components/shared/form';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getRoleMeta, USER_ROLES } from './role-meta';

export type UserForm = {
  name: string;
  email: string;
  phone?: string;
  role: string;
  status?: string;
};

const USER_STATUS_OPTIONS = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
  { label: 'Suspended', value: 'SUSPENDED' },
];

export function UserFormModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: UserForm) => Promise<void>;
  defaultValues?: Partial<UserForm>;
  mode: 'create' | 'edit';
}) {
  const form = useForm<UserForm>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'customer',
      status: 'ACTIVE',
      ...defaultValues,
    },
  });
  const {
    control,
    formState: { isSubmitting },
    watch,
    setValue,
    reset,
  } = form;
  const selectedRole = watch('role');

  useEffect(() => {
    if (open)
      reset({
        name: '',
        email: '',
        phone: '',
        role: 'customer',
        status: 'ACTIVE',
        ...defaultValues,
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add User' : 'Edit User'}
          </DialogTitle>
        </DialogHeader>
        <FormWrapper
          form={form}
          onSubmit={onSubmit}
          id="user-form"
          className="space-y-4 py-2"
        >
          <TextInputField
            control={control}
            name="name"
            label="Full Name"
            inputClassName="h-10 rounded-xl"
            rules={{ required: 'Required' }}
          />
          <TextInputField
            control={control}
            name="email"
            label="Email"
            type="email"
            inputClassName="h-10 rounded-xl"
            rules={{ required: 'Required' }}
          />
          <TextInputField
            control={control}
            name="phone"
            label="Phone"
            inputClassName="h-10 rounded-xl"
          />
          {mode === 'edit' && (
            <SelectField
              name="status"
              label="Status"
              options={USER_STATUS_OPTIONS}
            />
          )}
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Role</p>
            <div className="flex gap-2">
              {USER_ROLES.map((r) => {
                const meta = getRoleMeta(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setValue('role', r)}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all',
                      selectedRole === r
                        ? `${meta.bg} ${meta.color} border-current`
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <meta.icon className="h-3.5 w-3.5" />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        </FormWrapper>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="user-form"
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding…' : 'Saving…'}
            className="bg-primary hover:bg-primary/90 text-white rounded-xl"
          >
            {mode === 'create' ? 'Add User' : 'Save Changes'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

UserFormModal.displayName = 'UserFormModal';
