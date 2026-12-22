import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/policy-page';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for PK Groceries, Musafirkhana, Amethi.',
};

export default function PrivacyPage() {
  return (
    <PolicyPageView
      title="Privacy Policy"
      field="privacyPolicyText"
      fallback="PK Groceries collects only the customer account, contact, and order details required to prepare orders, manage store pickup or delivery, and provide support. Passwords are encrypted and authentication sessions are protected."
    />
  );
}
