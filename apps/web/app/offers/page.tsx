import type { Metadata } from 'next';
import Link from 'next/link';
import { WebProductCard, type WebProduct } from '@/components/web-product-card';

export const metadata: Metadata = {
  title: 'Special Offers',
  description: 'Verified grocery discounts and savings below MRP at PK Groceries.',
};

const api = process.env.API_URL ?? 'http://localhost:4000';

export default async function OffersPage() {
  let offers: WebProduct[] = [];
  let error = '';

  try {
    const res = await fetch(`${api}/api/v1/products?pageSize=50`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Catalogue service returned ${res.status}.`);
    const data = (await res.json()) as { items?: WebProduct[] };
    offers = (data.items ?? []).filter(
      (p) => typeof p.comparePaise === 'number' && p.comparePaise > p.pricePaise,
    );
  } catch (e) {
    error = e instanceof Error ? e.message : 'Offers could not be loaded.';
  }

  return (
    <main className="wrap py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-[#68766d] flex items-center gap-2">
        <Link href="/" className="hover:text-[#18683c]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#15271d]">Offers</span>
      </nav>

      <div>
        <h1 className="text-3xl font-extrabold text-[#15271d]">Special Offers</h1>
        <p className="mt-1 text-sm text-[#68766d]">
          Products currently priced below verified MRP.
        </p>
      </div>

      {error && (
        <p className="apierror" role="status">
          {error}
        </p>
      )}

      {offers.length === 0 && !error ? (
        <div className="rounded-2xl border border-[#e3e8e1] bg-white p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#15271d]">No active MRP discounts right now</p>
          <p className="text-sm text-[#68766d]">
            Browse all everyday essentials in our catalogue.
          </p>
          <Link href="/search" className="cta inline-block">
            Browse Catalogue →
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {offers.map((product) => (
            <WebProductCard key={product.id} product={product} apiBase={api} />
          ))}
        </div>
      )}
    </main>
  );
}
