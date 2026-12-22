'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { API_BASE, apiRequest, customerSession } from '@/lib/api';

type Suggestion = {
  id: string;
  name: string;
  slug: string;
  pricePaise: number;
  unitLabel: string;
};

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void customerSession().then(async (ok) => {
      setSignedIn(ok);
      if (!ok) return;
      try {
        const cart = await apiRequest<{ items?: Array<{ quantity: number }> }>(
          '/v1/cart',
          {},
          true,
        );
        const count = (cart.items ?? []).reduce((sum, i) => sum + i.quantity, 0);
        setCartCount(count);
      } catch {
        /* ignore transient */
      }
    });
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/v1/products/suggestions?q=${encodeURIComponent(trimmed)}`,
        );
        if (res.ok) {
          setSuggestions((await res.json()) as Suggestion[]);
        }
      } catch {
        /* ignore */
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <div className="topline">
        <div className="wrap topline-in">
          <span>PK Groceries · Musafirkhana, Amethi, UP (227813)</span>
          <span>Open daily 06:00 AM – 10:00 PM · Support: +91 8317010462</span>
        </div>
      </div>

      <header className="nav sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#e7e9e2]">
        <div className="wrap navin">
          <Link className="brand" href="/">
            <span className="mark">PK</span>
            <span>PK Groceries</span>
          </Link>

          <div ref={wrapRef} className="relative flex-1 max-w-md hidden sm:block">
            <form action="/search" className="w-full">
              <input
                aria-label="Search products"
                className="search w-full"
                name="q"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search atta, dal, oil, spices…"
              />
            </form>
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 rounded-xl border border-[#e2e8e1] bg-white shadow-lg overflow-hidden z-50">
                {suggestions.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${encodeURIComponent(item.slug)}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-[#f4f7f2] border-b border-[#f0f3ee] last:border-b-0"
                  >
                    <span className="font-medium text-[#15271d] truncate pr-2">
                      {item.name} <span className="text-xs text-[#68766d]">({item.unitLabel})</span>
                    </span>
                    <span className="font-bold text-[#18683c] shrink-0">
                      ₹{(item.pricePaise / 100).toFixed(0)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <nav className="navlinks hidden lg:flex" aria-label="Primary navigation">
            <Link href="/categories">Categories</Link>
            <Link href="/search">Products</Link>
            <Link href="/offers">Offers</Link>
            <Link href="/store-info">Store Info</Link>
            <Link href={signedIn ? '/account' : '/login'}>
              {signedIn ? 'Account' : 'Sign in'}
            </Link>
          </nav>

          <div className="flex items-center gap-2 ml-auto lg:ml-0">
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#e7f3ec] px-3.5 py-2 text-xs font-bold text-[#18683c] hover:bg-[#d5ebd9] transition"
            >
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#18683c] px-1.5 text-[11px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[#dce4dc] px-3 py-2 text-xs font-bold text-[#15271d]"
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>

        {/* Mobile Search & Drawer */}
        <div className="sm:hidden px-5 pb-3">
          <form action="/search">
            <input
              aria-label="Search products"
              className="search w-full"
              name="q"
              placeholder="Search atta, dal, oil, spices…"
            />
          </form>
        </div>

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#e7e9e2] bg-white px-5 py-4 grid gap-3 text-sm font-semibold text-[#15271d]"
          >
            <Link href="/categories" onClick={() => setMenuOpen(false)}>
              All Categories
            </Link>
            <Link href="/search" onClick={() => setMenuOpen(false)}>
              All Products
            </Link>
            <Link href="/offers" onClick={() => setMenuOpen(false)}>
              Special Offers
            </Link>
            <Link href="/store-info" onClick={() => setMenuOpen(false)}>
              Store Info &amp; Hours
            </Link>
            <Link href="/about" onClick={() => setMenuOpen(false)}>
              About PK Groceries
            </Link>
            <Link href="/contact" onClick={() => setMenuOpen(false)}>
              Contact &amp; Support
            </Link>
            <Link href={signedIn ? '/account' : '/login'} onClick={() => setMenuOpen(false)}>
              {signedIn ? 'My Account' : 'Sign In / Register'}
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
