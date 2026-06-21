import CheckoutPageClient from '../../../components/customer/CheckoutPageClient';
import { getProfile } from '@/services/profile';
import type { Address } from '@/types/address';

const mapProfileAddress = async (): Promise<Address | null> => {
  try {
    const profile = await getProfile();

    if (!profile?.address) {
      return null;
    }

    return {
      id: 'profile-primary',
      fullName: profile.name?.trim() || 'Customer',
      email: profile.email?.trim() || '',
      phone: profile.phone?.trim() || '',
      addressLine: profile.address.trim(),
      city: '',
      area: '',
      note: null,
      isDefault: true,
    };
  } catch (error) {
    console.error('Error loading profile address:', error);
    return null;
  }
};

export default async function CheckoutPage() {
  const primaryAddress = await mapProfileAddress();

  return <CheckoutPageClient initialPrimaryAddress={primaryAddress} />;
}
