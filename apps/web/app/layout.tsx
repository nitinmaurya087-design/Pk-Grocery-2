import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'PK Groceries | Fresh essentials, close to home',
    template: '%s | PK Groceries',
  },
  description:
    'Local grocery store in Musafirkhana, Amethi, Uttar Pradesh, India (227813). Open daily 6:00 AM–10:00 PM.',
  openGraph: {
    type: 'website',
    siteName: 'PK Groceries',
    title: 'PK Groceries | Fresh essentials, close to home',
    description: 'Local grocery store in Musafirkhana, Amethi, Uttar Pradesh, India.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PK Groceries',
    description: 'Local grocery store in Musafirkhana, Amethi, Uttar Pradesh, India.',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
