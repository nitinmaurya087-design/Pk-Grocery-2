import Link from 'next/link';
import { WebProductCard, type WebProduct } from '@/components/web-product-card';

type Category = {
  id: string;
  name: string;
  slug: string;
  isDemo: boolean;
  parentId?: string | null;
  _count?: { products: number };
};

const api = process.env.API_URL ?? 'http://localhost:4000';

async function getCatalog<T>(path: string): Promise<{ data?: T; error?: string }> {
  try {
    const response = await fetch(`${api}/api/v1/${path}`, { next: { revalidate: 30 } });
    if (!response.ok) return { error: `Catalogue service returned ${response.status}.` };
    return { data: (await response.json()) as T };
  } catch {
    return {
      error:
        'Catalogue service is unavailable. Start the API and database to load live catalogue data.',
    };
  }
}

export default async function Home() {
  const [categories, popular, recent] = await Promise.all([
    getCatalog<Category[]>('categories'),
    getCatalog<{ items: WebProduct[] }>('products?sort=popular&pageSize=8'),
    getCatalog<{ items: WebProduct[] }>('products?sort=newest&pageSize=8'),
  ]);

  const allCats = categories.data ?? [];
  const topCats = allCats.filter((c) => !c.parentId).slice(0, 12);
  const popularItems = popular.data?.items ?? [];
  const recentItems = recent.data?.items ?? [];
  const offerItems = [...popularItems, ...recentItems]
    .filter((p, idx, arr) => {
      const hasDiscount = typeof p.comparePaise === 'number' && p.comparePaise > p.pricePaise;
      return hasDiscount && arr.findIndex((x) => x.id === p.id) === idx;
    })
    .slice(0, 4);

  return (
    <main className="wrap space-y-12 py-8">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-[#173f2b] p-8 sm:p-12 text-white shadow-lg relative overflow-hidden">
        <div className="max-w-xl space-y-4 relative z-10">
          <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#d8f36a]">
            Musafirkhana, Amethi · Pincode 227813
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Everyday fresh groceries, right around home.
          </h1>
          <p className="text-sm sm:text-base text-[#d4ebdd] leading-relaxed">
            Shop trusted staples, grains, pulses, spices, dairy, snacks, and household essentials
            directly from PK Groceries. Order online for quick store pickup &amp; Pay at Store.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/search"
              className="rounded-full bg-[#d8f36a] px-6 py-3 text-sm font-extrabold text-[#15271d] hover:bg-[#c8e752] transition"
            >
              Explore Catalogue →
            </Link>
            <Link
              href="/categories"
              className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
            >
              Browse All Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Store Benefits */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: 'Store Pickup Enabled', sub: 'Order online and collect at counter with zero fee' },
          { title: 'Transparent INR Pricing', sub: 'Verified pack sizes and clear MRP savings' },
          { title: 'Open Daily 6 AM – 10 PM', sub: 'Serving Musafirkhana & Amethi (227813)' },
          { title: 'Direct Store Support', sub: 'Call +91 8317010462 for quick assistance' },
        ].map((b) => (
          <div
            key={b.title}
            className="rounded-2xl border border-[#e3e8e1] bg-white p-4 shadow-sm"
          >
            <h2 className="text-sm font-extrabold text-[#15271d]">{b.title}</h2>
            <p className="mt-1 text-xs text-[#68766d] leading-relaxed">{b.sub}</p>
          </div>
        ))}
      </section>

      {/* Featured Categories */}
      <section id="categories" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#15271d]">Shop by Category</h2>
            <p className="text-sm text-[#68766d]">Everyday staples for your kitchen and home.</p>
          </div>
          <Link href="/categories" className="text-sm font-bold text-[#18683c] hover:underline">
            View all ({allCats.length}) →
          </Link>
        </div>

        {categories.error && (
          <p className="apierror" role="status">
            {categories.error}
          </p>
        )}

        {topCats.length === 0 && !categories.error ? (
          <div className="rounded-2xl border border-[#e3e8e1] bg-white p-6 text-sm text-[#68766d]">
            Categories will appear here once published by the store.
          </div>
        ) : (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {topCats.map((cat) => (
              <Link
                key={cat.id}
                href={`/search?categoryId=${cat.id}`}
                className="flex items-center justify-between rounded-xl border border-[#e3e8e1] bg-white px-4 py-3.5 text-sm font-bold text-[#15271d] shadow-sm hover:border-[#18683c] hover:text-[#18683c] transition"
              >
                <span className="truncate pr-2">✳ {cat.name}</span>
                {typeof cat._count?.products === 'number' && (
                  <span className="text-xs font-semibold text-[#68766d] shrink-0">
                    {cat._count.products}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Special Offers (only when actual discounted products exist) */}
      {offerItems.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#15271d]">Special Offers</h2>
              <p className="text-sm text-[#68766d]">Verified savings below MRP.</p>
            </div>
            <Link href="/offers" className="text-sm font-bold text-[#18683c] hover:underline">
              All offers →
            </Link>
          </div>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {offerItems.map((product) => (
              <WebProductCard key={product.id} product={product} apiBase={api} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Picks */}
      <section id="products" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#15271d]">Popular Picks</h2>
            <p className="text-sm text-[#68766d]">Most ordered groceries from PK Groceries.</p>
          </div>
          <Link href="/search" className="text-sm font-bold text-[#18683c] hover:underline">
            Explore all →
          </Link>
        </div>

        {popular.error && (
          <p className="apierror" role="status">
            {popular.error}
          </p>
        )}

        {popularItems.length === 0 && !popular.error ? (
          <div className="rounded-2xl border border-[#e3e8e1] bg-white p-6 text-sm text-[#68766d]">
            Store products will appear here once verified and activated by the store owner.
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {popularItems.map((product) => (
              <WebProductCard key={product.id} product={product} apiBase={api} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Added */}
      {recentItems.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#15271d]">Recently Added</h2>
              <p className="text-sm text-[#68766d]">Latest arrivals in the store catalogue.</p>
            </div>
            <Link
              href="/search?sort=newest"
              className="text-sm font-bold text-[#18683c] hover:underline"
            >
              See newest →
            </Link>
          </div>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {recentItems.slice(0, 4).map((product) => (
              <WebProductCard key={product.id} product={product} apiBase={api} />
            ))}
          </div>
        </section>
      )}

      {/* About Store CTA */}
      <section className="rounded-3xl border border-[#dce4dc] bg-white p-8 grid gap-6 md:grid-cols-2 items-center shadow-sm">
        <div className="space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#18683c]">
            About PK Groceries
          </p>
          <h2 className="text-2xl font-extrabold text-[#15271d]">
            Trusted neighbourhood store in Musafirkhana, Amethi
          </h2>
          <p className="text-sm text-[#68766d] leading-relaxed">
            Owned by Ghanshyam Maurya, PK Groceries serves families across Musafirkhana (227813)
            with everyday groceries, transparent pricing, and convenient store pickup.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <Link
            href="/store-info"
            className="rounded-xl border border-[#dce4dc] px-5 py-3 text-sm font-bold text-[#15271d] hover:border-[#18683c]"
          >
            Store Info &amp; Hours
          </Link>
          <Link
            href="/contact"
            className="rounded-xl bg-[#18683c] px-5 py-3 text-sm font-bold text-white hover:bg-[#104929]"
          >
            Contact Store
          </Link>
        </div>
      </section>
    </main>
  );
}
