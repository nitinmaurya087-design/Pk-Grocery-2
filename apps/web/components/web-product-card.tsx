import Link from 'next/link';
import { ProductThumbnail } from './product-thumbnail';

export type WebProduct = {
  id: string;
  slug: string;
  name: string;
  unitLabel: string;
  pricePaise: number;
  comparePaise?: number | null;
  stockQty: number;
  isDemo: boolean;
  imageUrl?: string | null;
  images?: Array<{ id: string; url: string; altText: string | null; isPrimary: boolean }>;
  category?: { id?: string; name: string; slug: string };
};

export function WebProductCard({
  product,
  apiBase,
}: {
  product: WebProduct;
  apiBase: string;
}) {
  const hasDiscount =
    typeof product.comparePaise === 'number' && product.comparePaise > product.pricePaise;
  const discountPct = hasDiscount
    ? Math.round(((product.comparePaise! - product.pricePaise) / product.comparePaise!) * 100)
    : 0;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#e3e8e1] bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="relative">
          <Link href={`/products/${product.slug}`} aria-label={product.name}>
            <ProductThumbnail
              name={product.name}
              imageUrl={product.imageUrl}
              images={product.images}
              apiBase={apiBase}
            />
          </Link>
          {discountPct > 0 && (
            <span className="absolute left-2 top-2 rounded-md bg-[#18683c] px-2 py-0.5 text-[11px] font-extrabold text-white">
              {discountPct}% OFF
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#68766d]">
            {product.unitLabel}
          </p>
          <h3 className="text-sm font-bold leading-snug text-[#15271d] line-clamp-2 min-h-[40px]">
            <Link href={`/products/${product.slug}`} className="hover:text-[#18683c]">
              {product.name}
            </Link>
          </h3>
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2 border-t border-[#f0f3ee] pt-3">
        <div>
          <div className="text-base font-extrabold text-[#15271d]">
            ₹{(product.pricePaise / 100).toFixed(product.pricePaise % 100 === 0 ? 0 : 2)}
          </div>
          {hasDiscount && (
            <div className="text-xs text-[#78877e] line-through">
              ₹{(product.comparePaise! / 100).toFixed(product.comparePaise! % 100 === 0 ? 0 : 2)}
            </div>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="rounded-lg border border-[#18683c] bg-[#e7f3ec] px-3 py-1.5 text-xs font-extrabold text-[#18683c] hover:bg-[#18683c] hover:text-white transition"
        >
          {product.isDemo ? 'Preview' : product.stockQty > 0 ? 'View' : 'Out of stock'}
        </Link>
      </div>
    </article>
  );
}
