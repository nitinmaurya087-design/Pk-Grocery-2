import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/policy-page';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description: 'Order cancellation and refund policy for PK Groceries.',
};

export default function RefundPolicyPage() {
  return (
    <PolicyPageView
      title="Refund & Cancellation Policy"
      field="refundPolicyText"
      fallback="Orders in Pending or Confirmed status that have not been marked Paid can be cancelled online from My Orders. For items already packed or paid, please contact store support on +91 8317010462."
    />
  );
}
