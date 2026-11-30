import { CustomerProfileClient } from '@/components/customer/profile';
import { getCurrentUser } from '@/services/auth';
import { getProfile } from '@/services/profile';
import type { Profile } from '@/types/profile';

export default async function CustomerProfilePage() {
  const currentUser = await getCurrentUser().catch(() => null);

  if (!currentUser) {
    return (
      <CustomerProfileClient profile={null} currentUserEmail={undefined} loginRequired />
    );
  }

  let profile: Profile | null = null;

  try {
    profile = await getProfile();
  } catch {
    return (
      <CustomerProfileClient profile={null} currentUserEmail={undefined} loginRequired />
    );
  }

  return (
    <CustomerProfileClient
      profile={profile}
      currentUserEmail={profile?.email}
    />
  );
}
