import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Store Information',
  description: 'PK Groceries store address, hours, serviceable pincode, and payment configuration.',
};

type CheckoutConfig = {
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  upiEnabled: boolean;
  razorpayEnabled: boolean;
  payAtStoreEnabled: boolean;
  serviceablePincodes: string[];
};

const api = process.env.API_URL ?? 'http://localhost:4000';

export default async function StoreInfoPage() {
  let config: CheckoutConfig | null = null;
  try {
    const res = await fetch(`${api}/api/v1/store/checkout-config`, { cache: 'no-store' });
    if (res.ok) config = (await res.json()) as CheckoutConfig;
  } catch {
    /* ignore */
  }

  return (
    <main className="wrap py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-[#68766d] flex items-center gap-2">
        <Link href="/" className="hover:text-[#18683c]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#15271d]">Store Information</span>
      </nav>

      <h1 className="text-3xl font-extrabold text-[#15271d]">Store Information</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-[#e3e8e1] bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-lg font-extrabold text-[#15271d]">PK Groceries</h2>
          <p className="text-sm text-[#68766d]">
            <strong>Owner:</strong> Ghanshyam Maurya
          </p>
          <p className="text-sm text-[#68766d]">
            <strong>Location:</strong> Musafirkhana, Amethi, Uttar Pradesh, India
          </p>
          <p className="text-sm text-[#68766d]">
            <strong>Primary Service Area Pincode:</strong> 227813
          </p>
          <p className="text-sm text-[#68766d]">
            <strong>Business Hours:</strong> Daily, 06:00 AM – 10:00 PM (Asia/Kolkata)
          </p>
          <p className="text-sm text-[#68766d]">
            <strong>Support Phone:</strong>{' '}
            <a href="tel:+918317010462" className="text-[#18683c] font-semibold">
              +91 8317010462
            </a>
          </p>
          <p className="text-sm text-[#68766d]">
            <strong>Support Email:</strong>{' '}
            <a href="mailto:nitinmaurya087@gmail.com" className="text-[#18683c] font-semibold">
              nitinmaurya087@gmail.com
            </a>
          </p>
          <p className="text-sm text-[#68766d]">
            <strong>Invoice Format:</strong> ORDER INVOICE (NON-GST) · Currency: INR
          </p>
        </section>

        <section className="rounded-2xl border border-[#e3e8e1] bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-lg font-extrabold text-[#15271d]">Live Fulfilment &amp; Payments</h2>
          <ul className="space-y-2 text-sm text-[#15271d]">
            <li>
              • <strong>Store Pickup:</strong>{' '}
              {config?.pickupEnabled !== false ? 'Enabled' : 'Disabled'}
            </li>
            <li>
              • <strong>Pay at Store:</strong>{' '}
              {config?.payAtStoreEnabled !== false ? 'Enabled' : 'Disabled'}
            </li>
            <li>
              • <strong>Local Delivery &amp; COD:</strong>{' '}
              {config?.deliveryEnabled ? 'Enabled' : 'Disabled until configured by owner'}
            </li>
            <li>
              • <strong>UPI QR Payment:</strong>{' '}
              {config?.upiEnabled ? 'Enabled' : 'Disabled until store QR is configured'}
            </li>
            <li>
              • <strong>Razorpay Online Payment:</strong>{' '}
              {config?.razorpayEnabled ? 'Enabled' : 'Disabled until configured'}
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
