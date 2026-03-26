'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Container } from '@/components/shared/Container';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/shared/LoadingButton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  FormWrapper,
  TextInputField,
  TextareaField,
} from '@/components/shared/form';
import {
  Camera,
  User,
  CalendarDays,
  ShoppingBag,
  Lock,
  Heart,
  Pencil,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { toast } from 'sonner';

// ─── Types ────────────────────────────────────────────────────────────────────

type ProfileForm = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  bio: string;
};

type PasswordForm = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CustomerProfilePage() {
  const [editOpen, setEditOpen] = useState(false);
  const [profile, setProfile] = useState({
    fullName: 'Alice Johnson',
    email: 'alice@example.com',
    phone: '+1-555-0101',
    address: '42 User Lane, Apt 3B, New York, NY 10001',
    bio: 'Food lover based in New York. Always on the lookout for the best burgers and sushi in town!',
  });

  // Profile form
  const profileForm = useForm<ProfileForm>({
    defaultValues: profile,
  });
  const {
    control: pc,
    formState: { isSubmitting: ps },
  } = profileForm;

  // Password form
  const passwordForm = useForm<PasswordForm>();
  const {
    control: cc,
    reset: creset,
    formState: { isSubmitting: cs },
  } = passwordForm;
  const newPasswordValue = useWatch({ control: cc, name: 'newPassword' });

  function onSaveProfile(data: ProfileForm) {
    return new Promise<void>((res) =>
      setTimeout(() => {
        setProfile(data);
        toast.success('Profile updated successfully!');
        setEditOpen(false);
        res();
      }, 800),
    );
  }

  function onChangePassword() {
    return new Promise<void>((res) =>
      setTimeout(() => {
        toast.success('Password changed successfully!');
        creset();
        res();
      }, 800),
    );
  }

  return (
    <Container className="py-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your personal details and account settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* ── LEFT: Identity card ─────────────────────────────────────── */}
        <div className="space-y-4">
          {/* Avatar card */}
          <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
            {/* Banner */}
            <div className="relative h-24 bg-linear-to-br from-primary/20 to-pink-100 dark:from-primary/10 dark:to-pink-950/30" />

            <div className="px-5 pb-5">
              {/* Avatar */}
              <div className="relative -mt-8 mb-4">
                <div className="relative inline-block">
                  <div className="h-16 w-16 rounded-full bg-primary text-white text-xl font-black flex items-center justify-center shadow-md border-2 border-background">
                    AJ
                  </div>
                  <button
                    type="button"
                    className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary text-white flex items-center justify-center shadow"
                  >
                    <Camera className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>

              <p className="font-bold text-lg text-foreground leading-tight">
                {profile.fullName}
              </p>
              <p className="text-xs text-muted-foreground mb-3">
                {profile.email}
              </p>
              <Badge
                variant="outline"
                className="text-[10px] border-primary/30 text-primary"
              >
                Verified Customer
              </Badge>

              <Separator className="my-4" />

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: CalendarDays, label: 'Member', value: 'Jan 2024' },
                  { icon: ShoppingBag, label: 'Orders', value: '47' },
                  { icon: Heart, label: 'Saved', value: '12' },
                ].map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl border bg-muted/40 p-2.5 text-center space-y-1"
                  >
                    <Icon className="h-3.5 w-3.5 text-muted-foreground mx-auto" />
                    <p className="text-sm font-bold text-foreground">{value}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Forms ─────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">
          {/* Personal Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                <User className="h-4 w-4 text-primary" />
              </div>
              <h2 className="font-semibold text-foreground">Personal Info</h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-xl"
              onClick={() => {
                profileForm.reset(profile);
                setEditOpen(true);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </Button>
          </div>

          {/* Read-only display card */}
          <div className="rounded-2xl border bg-card shadow-sm divide-y divide-border overflow-hidden">
            {[
              {
                icon: User,
                iconBg: 'bg-primary/10',
                iconColor: 'text-primary',
                label: 'Full Name',
                value: profile.fullName,
              },
              {
                icon: Mail,
                iconBg: 'bg-blue-500/10',
                iconColor: 'text-blue-500',
                label: 'Email',
                value: profile.email,
              },
              {
                icon: Phone,
                iconBg: 'bg-green-500/10',
                iconColor: 'text-green-600',
                label: 'Phone',
                value: profile.phone,
              },
              {
                icon: MapPin,
                iconBg: 'bg-orange-500/10',
                iconColor: 'text-orange-500',
                label: 'Address',
                value: profile.address,
              },
            ].map(({ icon: Icon, iconBg, iconColor, label, value }) => (
              <div key={label} className="flex items-center gap-4 px-5 py-4">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                >
                  <Icon className={`h-4 w-4 ${iconColor}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                    {label}
                  </p>
                  <p className="text-sm font-medium text-foreground truncate mt-0.5">
                    {value}
                  </p>
                </div>
              </div>
            ))}
            {profile.bio && (
              <div className="px-5 py-4">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
                  Bio
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {profile.bio}
                </p>
              </div>
            )}
          </div>

          {/* Edit Profile Dialog */}
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
              </DialogHeader>
              <FormWrapper
                form={profileForm}
                onSubmit={onSaveProfile}
                id="edit-profile-form"
                className="space-y-4 py-2"
              >
                <div className="grid grid-cols-2 gap-4">
                  <TextInputField
                    control={pc}
                    name="fullName"
                    label="Full Name"
                    inputClassName="h-10 rounded-xl"
                    className="col-span-2"
                    rules={{ required: 'Required' }}
                  />
                  <TextInputField
                    control={pc}
                    name="email"
                    label="Email"
                    type="email"
                    inputClassName="h-10 rounded-xl"
                    rules={{ required: 'Required' }}
                  />
                  <TextInputField
                    control={pc}
                    name="phone"
                    label="Phone"
                    inputClassName="h-10 rounded-xl"
                    rules={{ required: 'Required' }}
                  />
                  <TextareaField
                    control={pc}
                    name="address"
                    label="Address"
                    rows={2}
                    textareaClassName="rounded-xl resize-none"
                    className="col-span-2"
                  />
                  <TextareaField
                    control={pc}
                    name="bio"
                    label="Bio"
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
                  onClick={() => setEditOpen(false)}
                >
                  Cancel
                </Button>
                <LoadingButton
                  type="submit"
                  form="edit-profile-form"
                  loading={ps}
                  loadingText="Saving..."
                  className="bg-primary hover:bg-primary/90 text-white rounded-xl"
                >
                  Save Changes
                </LoadingButton>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Change Password */}
          <div className="flex items-center gap-2 mt-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/10">
              <Lock className="h-4 w-4 text-orange-500" />
            </div>
            <h2 className="font-semibold text-foreground">Change Password</h2>
          </div>

          <FormWrapper
            form={passwordForm}
            onSubmit={onChangePassword}
            className="rounded-2xl border bg-card shadow-sm p-5 space-y-4"
          >
            <TextInputField
              control={cc}
              name="currentPassword"
              label="Current Password"
              type="password"
              placeholder="••••••••"
              inputClassName="h-10 rounded-xl"
              rules={{ required: 'Current password is required' }}
            />
            <div className="grid grid-cols-2 gap-4">
              <TextInputField
                control={cc}
                name="newPassword"
                label="New Password"
                type="password"
                placeholder="••••••••"
                inputClassName="h-10 rounded-xl"
                rules={{
                  required: 'New password is required',
                  minLength: { value: 8, message: 'Min 8 characters' },
                }}
              />
              <TextInputField
                control={cc}
                name="confirmPassword"
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                inputClassName="h-10 rounded-xl"
                rules={{
                  required: 'Please confirm your password',
                  validate: (v) =>
                    v === newPasswordValue || 'Passwords do not match',
                }}
              />
            </div>
            <div className="flex justify-end">
              <LoadingButton
                type="submit"
                loading={cs}
                loadingText="Updating..."
                className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl px-6"
              >
                Update Password
              </LoadingButton>
            </div>
          </FormWrapper>
        </div>
      </div>
    </Container>
  );
}
