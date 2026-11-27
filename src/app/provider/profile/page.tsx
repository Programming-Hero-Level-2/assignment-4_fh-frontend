import {
  ChangePasswordForm,
  OwnerDetailsForm,
  RestaurantProfileForm,
} from '@/components/modules/provider/profile';
import { getProfile } from '@/services/profile';

export default async function ProviderProfilePage() {
  const profile = await getProfile();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Profile Settings</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Manage your restaurant profile, owner details, and account security.
        </p>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <RestaurantProfileForm />

        <div className="space-y-6">
          <OwnerDetailsForm profile={profile} />
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}
