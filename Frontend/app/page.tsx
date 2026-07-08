'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search, MapPin, TrendingUp, Shield, Users, Building2,
  ArrowRight, Star, CheckCircle, Home, Warehouse, Trees
} from 'lucide-react';
import PropertyCard from '@/components/property/PropertyCard';

const HERO_IMAGE = 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1600';

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad', 'Noida', 'Gurugram'];

const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartments', icon: Building2, image: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { value: 'house', label: 'Houses', icon: Home, image: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { value: 'villa', label: 'Villas', icon: Star, image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { value: 'plot', label: 'Plots', icon: Trees, image: 'https://images.pexels.com/photos/440731/pexels-photo-440731.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { value: 'commercial', label: 'Commercial', icon: Warehouse, image: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=400' },
];

const STATS = [
  { value: '50,000+', label: 'Active Listings', icon: Building2 },
  { value: '1.2M+', label: 'Happy Users', icon: Users },
  { value: '500+', label: 'Cities Covered', icon: MapPin },
  { value: '99%', label: 'Verified Properties', icon: Shield },
];

const FEATURES = [
  { icon: Shield, title: 'Verified Listings', desc: 'Every property is verified by our team before going live on the platform.' },
  { icon: Users, title: 'Direct Owner Contact', desc: 'Connect directly with property owners. No broker fees, no hidden costs.' },
  { icon: TrendingUp, title: 'Market Insights', desc: 'Get real-time price trends and neighbourhood insights for smarter decisions.' },
];

interface Property {
  id: string; title: string; property_type: string; listing_type: string;
  price: number; bedrooms?: number; bathrooms?: number; area_sqft?: number;
  city: string; locality?: string; images?: string[]; views_count?: number; created_at: string;
}

export default function HomePage() {
  const router = useRouter();
  const [listingType, setListingType] = useState<'sale' | 'rent'>('sale');
  const [city, setCity] = useState('');
  const [query, setQuery] = useState('');
  const [featured, setFeatured] = useState<Property[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    fetch(`${apiUrl}/api/properties?limit=6&sort=newest&t=${Date.now()}`, {
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
      cache: 'no-store'
    })
      .then((r) => r.json())
      .then((d) => setFeatured(d.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingFeatured(false));
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (listingType) params.set('listing_type', listingType);
    if (city) params.set('city', city);
    if (query) params.set('q', query);
    router.push(`/listings?${params.toString()}`);
  };

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src={HERO_IMAGE} alt="Beautiful property" fill className="object-cover" priority unoptimized />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900/70 via-gray-900/60 to-gray-900/80" />
        </div>

        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-full border border-white/20 mb-6">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            Trusted by 1.2 Million+ home seekers
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-4">
            Find Your Perfect
            <span className="block text-blue-400"> Dream Home</span>
          </h1>
          <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            50,000+ verified properties across 500+ cities. Buy, rent, or sell with confidence.
          </p>

          {/* Search Box */}
          <div className="bg-white rounded-2xl shadow-2xl p-4 max-w-4xl mx-auto">
            {/* Tabs */}
            <div className="flex gap-1 mb-4 bg-gray-100 rounded-xl p-1 w-fit">
              {(['sale', 'rent'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setListingType(t)}
                  className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                    listingType === t ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {t === 'sale' ? 'Buy' : 'Rent'}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400 w-4 h-4" />
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 appearance-none bg-gray-50"
                >
                  <option value="">Select City</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex-[2] relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search by locality, landmark, project..."
                  className="w-full pl-10 pr-4 py-3.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                />
              </div>
              <button
                onClick={handleSearch}
                className="bg-blue-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm whitespace-nowrap"
              >
                <Search className="w-4 h-4" /> Search
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              <span className="text-xs text-gray-500">Popular:</span>
              {CITIES.slice(0, 5).map((c) => (
                <button key={c} onClick={() => { setCity(c); router.push(`/listings?city=${c}&listing_type=${listingType}`); }}
                  className="text-xs text-blue-600 hover:text-blue-800 hover:underline">
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-blue-600 py-12">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center text-white">
              <Icon className="w-6 h-6 mx-auto mb-2 text-blue-200" />
              <div className="text-3xl font-bold">{value}</div>
              <div className="text-blue-200 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by Type */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">Browse by Property Type</h2>
            <p className="text-gray-500 mt-2">Find exactly what you're looking for</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {PROPERTY_TYPES.map(({ value, label, image }) => (
              <Link
                key={value}
                href={`/listings?property_type=${value}`}
                className="group relative rounded-2xl overflow-hidden h-40 cursor-pointer"
              >
                <Image src={image} alt={label} fill className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white font-semibold text-sm">{label}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Latest Properties</h2>
              <p className="text-gray-500 mt-1">Freshly listed properties across India</p>
            </div>
            <Link href="/listings" className="flex items-center gap-1 text-blue-600 font-semibold hover:text-blue-800 text-sm">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100">
                  <div className="shimmer h-52" />
                  <div className="p-4 space-y-3">
                    <div className="shimmer h-4 rounded w-2/3" />
                    <div className="shimmer h-3 rounded w-full" />
                    <div className="shimmer h-3 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500">
              <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">No listings yet</p>
              <p className="text-sm mt-1">Be the first to post a property!</p>
              <Link href="/post-property" className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors text-sm">
                Post a Property <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose RealNest?</h2>
            <p className="text-gray-500 mt-2">Built for buyers, sellers, and renters</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-700 to-blue-600">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Find Your Dream Home?</h2>
          <p className="text-blue-100 text-lg mb-8">Join over 1.2 million Indians who found their perfect property on RealNest.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/listings" className="bg-white text-blue-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2">
              Browse Properties <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/post-property" className="border-2 border-white text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-white/10 transition-colors">
              List Your Property
            </Link>
          </div>
          <div className="flex items-center justify-center gap-6 mt-8 text-blue-200 text-sm">
            {['Free Listing', 'No Brokerage', 'Verified Buyers'].map((t) => (
              <div key={t} className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" /> {t}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
