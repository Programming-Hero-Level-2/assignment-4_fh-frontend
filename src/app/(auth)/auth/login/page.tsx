import { AuthFormLayout } from '@/components/modules/auth/AuthFormLayout';
import { LoginForm } from './_components/LoginForm';

export default function LoginPage() {
  return (
    <AuthFormLayout
      title="Welcome back 👋"
      subtitle="Sign in to your FoodHub account"
    >
      <LoginForm />
    </AuthFormLayout>
  );
}
