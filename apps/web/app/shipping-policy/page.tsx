import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/policy-page';

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy',
  description: 'Store pickup and local delivery policy for PK Groceries.',
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPageView
      title="Shipping & Delivery Policy"
      field="shippingPolicyText"
      fallback="Store pickup at PK Groceries (Musafirkhana, Amethi, UP 227813) is enabled daily from 06:00 AM to 10:00 PM. Local home delivery is enabled only for serviceable pincodes configured by the store owner."
    />
  );
}
