import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#e2e7df] bg-white text-[#15271d]">
      <div className="wrap py-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 font-extrabold text-lg">
            <span className="mark">PK</span>
            <span>PK Groceries</span>
          </div>
          <p className="text-sm text-[#68766d] leading-relaxed">
            Your neighbourhood grocery store in Musafirkhana, Amethi, Uttar Pradesh (227813). Owned
            by Ghanshyam Maurya.
          </p>
          <p className="text-xs font-semibold text-[#18683c]">
            Open daily: 06:00 AM – 10:00 PM (IST)
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#68766d]">Shop</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/categories" className="hover:text-[#18683c]">
                All Categories
              </Link>
            </li>
            <li>
              <Link href="/search" className="hover:text-[#18683c]">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/offers" className="hover:text-[#18683c]">
                Special Offers
              </Link>
            </li>
            <li>
              <Link href="/lists" className="hover:text-[#18683c]">
                Shopping Lists
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-[#18683c]">
                Wishlist
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#68766d]">
            Customer Care
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/account" className="hover:text-[#18683c]">
                My Account
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-[#18683c]">
                Order History
              </Link>
            </li>
            <li>
              <Link href="/store-info" className="hover:text-[#18683c]">
                Store Information
              </Link>
            </li>
            <li>
              <Link href="/help" className="hover:text-[#18683c]">
                Help &amp; Support
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#18683c]">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#18683c]">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#68766d]">
            Policies &amp; Support
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/privacy" className="hover:text-[#18683c]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#18683c]">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/shipping-policy" className="hover:text-[#18683c]">
                Shipping &amp; Delivery Policy
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="hover:text-[#18683c]">
                Refund &amp; Cancellation Policy
              </Link>
            </li>
            <li className="pt-2 text-xs text-[#68766d]">
              Phone: <a href="tel:+918317010462">+91 8317010462</a>
            </li>
            <li className="text-xs text-[#68766d]">
              Email: <a href="mailto:nitinmaurya087@gmail.com">nitinmaurya087@gmail.com</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#eef1eb] py-4">
        <div className="wrap flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#68766d]">
          <span>© {new Date().getFullYear()} PK Groceries · Musafirkhana, Amethi</span>
          <span>INR Pricing · Non-GST Order Invoices · Store Pickup Enabled</span>
        </div>
      </div>
    </footer>
  );
}
