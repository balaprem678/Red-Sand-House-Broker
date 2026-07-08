import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'RealNest - Find Your Dream Home',
    template: '%s | RealNest',
  },
  description: "India's trusted real estate platform with 50,000+ verified property listings. Buy, sell, or rent apartments, houses, villas, and commercial spaces.",
  keywords: ['real estate', 'property', 'buy home', 'rent apartment', 'india property'],
  openGraph: {
    type: 'website',
    siteName: 'RealNest',
    title: 'RealNest - Find Your Dream Home',
    description: "India's trusted real estate platform with 50,000+ verified property listings.",
    images: [{ url: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1200' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
