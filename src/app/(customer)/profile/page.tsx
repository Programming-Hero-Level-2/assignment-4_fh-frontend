import { CustomerProfileClient } from '@/components/customer/profile';
import { getProfile } from '@/services/profile';

export default async function CustomerProfilePage() {
  const profile = await getProfile();

  return (
    <CustomerProfileClient
      profile={profile}
      currentUserEmail={profile?.email}
    />
  );
}
