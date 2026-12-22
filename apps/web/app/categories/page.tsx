import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'All Categories',
  description: 'Browse all grocery categories at PK Groceries, Musafirkhana, Amethi.',
};

const api = process.env.API_URL ?? 'http://localhost:4000';

type Category = {
  id: string;
  name: string;
  slug: string;
  isDemo: boolean;
  parentId?: string | null;
  _count?: { products: number };
};

export default async function CategoriesPage() {
  let items: Category[] = [];
  let error = '';

  try {
    const response = await fetch(`${api}/api/v1/categories`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Catalogue service returned ${response.status}.`);
    items = (await response.json()) as Category[];
  } catch (cause) {
    error = cause instanceof Error ? cause.message : 'Categories could not be loaded.';
  }

  const parents = items.filter((c) => !c.parentId);

  return (
    <main className="wrap py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-[#68766d] flex items-center gap-2">
        <Link href="/" className="hover:text-[#18683c]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#15271d]">Categories</span>
      </nav>

      <div>
        <h1 className="text-3xl font-extrabold text-[#15271d]">Shop by Category</h1>
        <p className="mt-1 text-sm text-[#68766d]">
          Explore all verified grocery aisles at PK Groceries ({parents.length} categories).
        </p>
      </div>

      {error && (
        <p role="status" className="apierror">
          {error}
        </p>
      )}

      {parents.length === 0 && !error ? (
        <div className="rounded-2xl border border-[#e3e8e1] bg-white p-8 text-center text-sm text-[#68766d]">
          No categories are published yet. Check back soon.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {parents.map((category) => {
            const children = items.filter((c) => c.parentId === category.id);
            const count = category._count?.products;
            return (
              <div
                key={category.id}
                className="rounded-2xl border border-[#e3e8e1] bg-white p-5 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/search?categoryId=${category.id}`}
                    className="text-base font-extrabold text-[#15271d] hover:text-[#18683c]"
                  >
                    ✳ {category.name}
                  </Link>
                  {typeof count === 'number' && (
                    <span className="rounded-full bg-[#e7f3ec] px-2.5 py-0.5 text-xs font-bold text-[#18683c]">
                      {count} {count === 1 ? 'item' : 'items'}
                    </span>
                  )}
                </div>

                {children.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#f0f3ee]">
                    {children.map((sub) => (
                      <Link
                        key={sub.id}
                        href={`/search?categoryId=${sub.id}`}
                        className="rounded-lg bg-[#f4f6f1] px-2.5 py-1 text-xs font-semibold text-[#4b5d52] hover:text-[#18683c]"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}

                <Link
                  href={`/search?categoryId=${category.id}`}
                  className="text-xs font-bold text-[#18683c] hover:underline"
                >
                  Browse aisle →
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
