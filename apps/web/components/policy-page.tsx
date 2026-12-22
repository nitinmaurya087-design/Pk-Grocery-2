import Link from 'next/link';

type StorePolicies = {
  privacyPolicyText: string | null;
  termsText: string | null;
  shippingPolicyText: string | null;
  returnPolicyText: string | null;
  refundPolicyText: string | null;
};

const api = process.env.API_URL ?? 'http://localhost:4000';

export async function PolicyPageView({
  title,
  field,
  fallback,
}: {
  title: string;
  field: keyof StorePolicies;
  fallback: string;
}) {
  let body: string | null = null;
  try {
    const res = await fetch(`${api}/api/v1/store/policies`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as StorePolicies;
      body = data[field]?.trim() || null;
    }
  } catch {
    /* keep fallback */
  }

  return (
    <main className="wrap py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-[#68766d] flex items-center gap-2">
        <Link href="/" className="hover:text-[#18683c]">
          Home
        </Link>
        <span>/</span>
        <Link href="/policies" className="hover:text-[#18683c]">
          Policies
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#15271d]">{title}</span>
      </nav>

      <h1 className="text-3xl font-extrabold text-[#15271d]">{title}</h1>

      <section className="rounded-2xl border border-[#e3e8e1] bg-white p-6 shadow-sm space-y-4">
        <p className="text-sm text-[#15271d] leading-relaxed whitespace-pre-line">
          {body ?? fallback}
        </p>
        <p className="text-xs text-[#68766d] border-t border-[#f0f3ee] pt-4">
          PK Groceries · Musafirkhana, Amethi, Uttar Pradesh (227813) · Support: +91 8317010462 ·{' '}
          <a href="mailto:nitinmaurya087@gmail.com" className="text-[#18683c] underline">
            nitinmaurya087@gmail.com
          </a>
        </p>
      </section>
    </main>
  );
}
