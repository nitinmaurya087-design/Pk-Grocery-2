import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/policy-page';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and Conditions for ordering from PK Groceries.',
};

export default function TermsPage() {
  return (
    <PolicyPageView
      title="Terms & Conditions"
      field="termsText"
      fallback="All prices (in INR), pack sizes, and stock availability are verified by the PK Groceries backend at checkout. Store pickup orders are payable at the counter unless online payment is enabled by the store owner. Invoices are issued as ORDER INVOICE (NON-GST)."
    />
  );
}
