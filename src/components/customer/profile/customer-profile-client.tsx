'use client';

import { Container } from '@/components/shared/Container';
import { Button } from '@/components/ui/button';
import type { Profile, ProfileFormValues } from '@/types/profile';
import { Pencil, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ChangePasswordSection } from './change-password-section';
import { EditProfileDialog } from './edit-profile-dialog';
import { ProfileDetailsCard } from './profile-details-card';
import { ProfileIdentityCard } from './profile-identity-card';

type CustomerProfileClientProps = {
  profile?: Profile | null;
  currentUserEmail?: string;
};

export function CustomerProfileClient({
  profile,
  currentUserEmail,
}: CustomerProfileClientProps) {
  const router = useRouter();

  const profileData: ProfileFormValues = {
    name: profile?.name || '',
    email: profile?.email || currentUserEmail || '',
    avatar: profile?.avatar || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
  };

  const [editOpen, setEditOpen] = useState(false);

  return (
    <Container className="py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your personal details and account settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <ProfileIdentityCard
          name={profileData.name}
          email={profileData.email}
          avatar={profileData.avatar}
          joinedDate={profile?.createdAt}
          totalOrders={profile?.orders}
        />

        <div className="lg:col-span-2 space-y-5">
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
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </Button>
          </div>

          <ProfileDetailsCard profile={profileData} />

          <EditProfileDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            defaultValues={profileData}
            profileId={profile?.id}
            onSaved={() => router.refresh()}
          />

          <ChangePasswordSection />
        </div>
      </div>
    </Container>
  );
}
