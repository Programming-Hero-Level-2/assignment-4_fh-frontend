import {
  ChangePasswordForm,
  OwnerDetailsForm,
  RestaurantProfileForm,
} from '@/components/modules/provider/profile';

export default function ProviderProfilePage() {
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
          <OwnerDetailsForm />
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}
