import { AuthFormLayout } from '@/components/modules/auth/AuthFormLayout';
import { RegisterForm } from './_components/RegisterForm';

export default function RegisterPage() {
  return (
    <AuthFormLayout
      title="Create your account 🍕"
      subtitle="Join FoodHub and start ordering today"
    >
      <RegisterForm />
    </AuthFormLayout>
  );
}
