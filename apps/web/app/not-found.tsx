import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="wrap py-16 text-center space-y-4">
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#18683c]">404</p>
      <h1 className="text-3xl font-extrabold text-[#15271d]">Page not found</h1>
      <p className="text-sm text-[#68766d] max-w-md mx-auto">
        The page or product you requested could not be found. Browse our categories or search the
        catalogue below.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link href="/" className="cta">
          Go Home
        </Link>
        <Link
          href="/categories"
          className="rounded-full border border-[#dce4dc] bg-white px-5 py-3 text-sm font-bold text-[#15271d]"
        >
          Browse Categories
        </Link>
      </div>
    </main>
  );
}
