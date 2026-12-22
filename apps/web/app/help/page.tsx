import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Help & Support',
  description: 'Customer support, order pickup help, and FAQs for PK Groceries.',
};

const FAQS = [
  {
    q: 'How do I place an order?',
    a: 'Add verified products to your cart, go to Checkout, select Store Pickup (Pay at Store), and place your order. You can pay at the store counter when collecting your groceries.',
  },
  {
    q: 'Is home delivery available?',
    a: 'Home delivery and online payments appear at checkout only when enabled and configured by the store owner. Currently, Store Pickup & Pay at Store are enabled for Musafirkhana, Amethi (227813).',
  },
  {
    q: 'When can I cancel an order?',
    a: 'You can cancel an order online from My Orders while its status is Pending or Confirmed and payment is not yet marked Paid.',
  },
  {
    q: 'What if I forgot my password?',
    a: 'Contact PK Groceries support on +91 8317010462 or email nitinmaurya087@gmail.com for account recovery assistance.',
  },
];

export default function HelpPage() {
  return (
    <main className="wrap py-8 space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-[#68766d] flex items-center gap-2">
        <Link href="/" className="hover:text-[#18683c]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#15271d]">Help &amp; Support</span>
      </nav>

      <div>
        <h1 className="text-3xl font-extrabold text-[#15271d]">Help &amp; Support</h1>
        <p className="mt-1 text-sm text-[#68766d]">
          Store hours: 06:00 AM – 10:00 PM (IST) · Phone: +91 8317010462 ·{' '}
          <a href="mailto:nitinmaurya087@gmail.com" className="text-[#18683c] underline">
            nitinmaurya087@gmail.com
          </a>
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {FAQS.map((item) => (
          <section
            key={item.q}
            className="rounded-2xl border border-[#e3e8e1] bg-white p-6 shadow-sm space-y-2"
          >
            <h2 className="text-base font-extrabold text-[#15271d]">{item.q}</h2>
            <p className="text-sm text-[#68766d] leading-relaxed">{item.a}</p>
          </section>
        ))}
      </div>

      <div className="rounded-2xl border border-[#dce4dc] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-[#15271d]">Need order-specific help?</h2>
          <p className="text-sm text-[#68766d]">
            Signed-in customers can raise support tickets directly from their account.
          </p>
        </div>
        <Link href="/account/support" className="cta">
          Open Support Tickets →
        </Link>
      </div>
    </main>
  );
}
