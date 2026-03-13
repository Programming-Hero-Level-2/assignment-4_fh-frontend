import { AuthFormLayout } from '@/components/modules/auth/AuthFormLayout';
import { ProviderSignupForm } from './_components/ProviderSignupForm';

export default function ProviderSignupPage() {
  return (
    <AuthFormLayout
      title="Become a Provider 🍽️"
      subtitle="Register your restaurant and start serving today"
    >
      <ProviderSignupForm />
    </AuthFormLayout>
  );
}
