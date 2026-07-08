'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import {
  MapPin, BedDouble, Bath, Maximize2, Eye, Phone, Mail, User,
  ChevronLeft, ChevronRight, Share2, Heart, CheckCircle, AlertCircle, ArrowLeft, Building2
} from 'lucide-react';
import PropertyCard from '@/components/property/PropertyCard';
import { useAuth } from '@/contexts/AuthContext';

const PLACEHOLDER: Record<string, string> = {
  apartment: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200',
  house: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1200',
  villa: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1200',
  plot: 'https://images.pexels.com/photos/440731/pexels-photo-440731.jpeg?auto=compress&cs=tinysrgb&w=1200',
  commercial: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1200',
  pg: 'https://images.pexels.com/photos/1571468/pexels-photo-1571468.jpeg?auto=compress&cs=tinysrgb&w=1200',
};

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

interface SimilarProp {
  id: string; title: string; property_type: string; listing_type: string;
  price: number; bedrooms?: number; bathrooms?: number; area_sqft?: number;
  city: string; locality?: string; images?: string[]; views_count?: number; created_at: string;
}

function normalizeProperty(item: any) {
  return {
    ...item,
    property_type: item?.property_type ?? item?.propertyType ?? 'apartment',
    listing_type: item?.listing_type ?? item?.listingType ?? 'sale',
    price: Number(item?.price ?? 0),
    city: item?.city ?? '',
    locality: item?.locality ?? item?.area,
    images: item?.images ?? item?.image_urls ?? [],
    views_count: Number(item?.views_count ?? item?.viewsCount ?? 0),
    created_at: item?.created_at ?? item?.createdAt ?? '',
    amenities: item?.amenities ?? [],
  };
}

interface Props {
  propertyId: string;
  initialProperty: any;
}

export default function PropertyDetailClient({ propertyId, initialProperty }: Props) {
  const { user, getToken } = useAuth();
  const [property, setProperty] = useState<any>(initialProperty ? normalizeProperty(initialProperty) : null);
  const [imgIndex, setImgIndex] = useState(0);
  const [similar, setSimilar] = useState<SimilarProp[]>([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [inquiryState, setInquiryState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [inquiryError, setInquiryError] = useState('');
  const [saved, setSaved] = useState(false);
  const [pageLoading, setPageLoading] = useState(!initialProperty);

  useEffect(() => {
    if (!initialProperty) {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      fetch(`${apiUrl}/api/properties/${propertyId}`)
        .then((r) => r.json())
        .then((d) => setProperty(d?.data ? normalizeProperty(d.data) : null))
        .catch(() => {})
        .finally(() => setPageLoading(false));
    }
  }, [propertyId, initialProperty]);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    fetch(`${apiUrl}/api/properties/${propertyId}/similar`)
      .then((r) => r.json())
      .then((d) => setSimilar(Array.isArray(d?.data) ? d.data.map(normalizeProperty) : []))
      .catch(() => {});
  }, [propertyId]);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: user.name ?? f.name, email: user.email ?? f.email, phone: user.phone ?? f.phone }));
  }, [user]);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryState('loading');
    setInquiryError('');
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/inquiries`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ propertyId, ...form }),
      });
      const data = await res.json();
      if (!res.ok) { setInquiryError(data.error ?? 'Failed to submit inquiry'); setInquiryState('error'); }
      else setInquiryState('success');
    } catch {
      setInquiryError('Network error. Please try again.');
      setInquiryState('error');
    }
  };

  if (pageLoading) {
    return (
      <div className="pt-16 min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="shimmer h-6 rounded w-48 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="shimmer h-96 rounded-2xl" />
              <div className="shimmer h-48 rounded-2xl" />
            </div>
            <div className="shimmer h-80 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Building2 className="w-16 h-16 mx-auto text-gray-200 mb-4" />
          <h2 className="text-xl font-bold text-gray-700 mb-2">Property Not Found</h2>
          <p className="text-gray-400 mb-6">This listing may have been removed or is no longer available.</p>
          <Link href="/listings" className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
            Browse Listings
          </Link>
        </div>
      </div>
    );
  }

  const images = property.images?.length > 0
    ? property.images
    : [PLACEHOLDER[property.property_type] ?? PLACEHOLDER.apartment];
  const amenities = property.amenities ?? [];
  const owner = property.user_profiles;

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
          <Link href="/listings" className="flex items-center gap-1 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to listings
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate max-w-xs">{property.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-5">
            {/* Image gallery */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <div className="relative h-80 sm:h-[460px]">
                <Image src={images[imgIndex]} alt={property.title} fill className="object-cover" unoptimized priority />
                {images.length > 1 && (
                  <>
                    <button onClick={() => setImgIndex((i) => (i - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={() => setImgIndex((i) => (i + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {images.map((_: string, i: number) => (
                        <button key={i} onClick={() => setImgIndex(i)}
                          className={`h-2 rounded-full transition-all ${i === imgIndex ? 'bg-white w-4' : 'bg-white/60 w-2'}`} />
                      ))}
                    </div>
                  </>
                )}
                <div className="absolute top-3 right-3 flex gap-2">
                  <button onClick={() => setSaved(!saved)}
                    className="w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors">
                    <Heart className={`w-4 h-4 ${saved ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
                  </button>
                  <button onClick={() => navigator.share?.({ title: property.title, url: window.location.href }).catch(() => {})}
                    className="w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors">
                    <Share2 className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>
              {images.length > 1 && (
                <div className="p-3 flex gap-2 overflow-x-auto">
                  {images.slice(0, 6).map((img: string, i: number) => (
                    <button key={i} onClick={() => setImgIndex(i)}
                      className={`relative w-16 h-14 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${i === imgIndex ? 'border-blue-600' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                      <Image src={img} alt="" fill className="object-cover" unoptimized />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Property info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex gap-2 mb-2">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${property.listing_type === 'rent' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                      For {property.listing_type === 'rent' ? 'Rent' : 'Sale'}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 capitalize">{property.property_type}</span>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 leading-snug">{property.title}</h1>
                  <div className="flex items-center gap-1.5 mt-2 text-gray-500 text-sm">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    {property.address ?? [property.locality, property.city].filter(Boolean).join(', ')}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-blue-700">{formatPrice(property.price)}</p>
                  {property.listing_type === 'rent' && <p className="text-gray-400 text-sm">/month</p>}
                  {property.area_sqft && (
                    <p className="text-gray-400 text-xs mt-1">₹{Math.round(property.price / property.area_sqft).toLocaleString('en-IN')}/sqft</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-gray-100">
                {[
                  property.bedrooms != null && { icon: BedDouble, value: property.bedrooms, label: 'Bedrooms' },
                  property.bathrooms != null && { icon: Bath, value: property.bathrooms, label: 'Bathrooms' },
                  property.area_sqft && { icon: Maximize2, value: `${property.area_sqft.toLocaleString()}`, label: 'Sq. Ft.' },
                  { icon: Eye, value: property.views_count ?? 0, label: 'Views' },
                ].filter(Boolean).map((item: any) => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{item.value}</p>
                      <p className="text-xs text-gray-400">{item.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {property.description && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">About this property</h2>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{property.description}</p>
              </div>
            )}

            {amenities.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {amenities.map((a: string) => (
                    <div key={a} className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" /> {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Listing Details</h2>
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                {[['City', property.city], ['Locality', property.locality ?? '-'], ['Property Type', property.property_type],
                  ['Listing Type', property.listing_type === 'rent' ? 'For Rent' : 'For Sale'],
                  ['Listed On', formatDate(property.created_at)], ['Property ID', property.id.slice(0, 8).toUpperCase()]
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-gray-400">{k}</p>
                    <p className="text-gray-900 font-medium capitalize">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            {owner && (
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-4">Listed by</h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-700 font-bold text-lg">{(owner.name || 'O').charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{owner.name || 'Property Owner'}</p>
                    <div className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle className="w-3 h-3" /> Verified Owner
                    </div>
                  </div>
                </div>
                {owner.phone && (
                  <a href={`tel:${owner.phone}`}
                    className="flex items-center justify-center gap-2 w-full py-2.5 border border-blue-200 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-50 transition-colors">
                    <Phone className="w-4 h-4" /> {owner.phone}
                  </a>
                )}
              </div>
            )}

            {/* Inquiry form */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-1">Contact Owner</h3>
              <p className="text-xs text-gray-400 mb-4">Send a direct inquiry to the property owner</p>

              {inquiryState === 'success' ? (
                <div className="text-center py-6">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="font-semibold text-gray-900">Inquiry Sent!</p>
                  <p className="text-gray-500 text-sm mt-1">The owner will contact you shortly.</p>
                  <button onClick={() => setInquiryState('idle')} className="mt-4 text-blue-600 text-sm hover:underline">
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquiry} className="space-y-3">
                  {inquiryState === 'error' && (
                    <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 text-xs">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" /> {inquiryError}
                    </div>
                  )}
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required
                      placeholder="Your full name"
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required
                      placeholder="Email address"
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} required
                      placeholder="Phone number"
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="I'm interested in this property..."
                    rows={3}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                  <button type="submit" disabled={inquiryState === 'loading'}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {inquiryState === 'loading' ? 'Sending...' : 'Send Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Similar properties */}
        {similar.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900">Similar Properties</h2>
              <Link href={`/listings?property_type=${property.property_type}&city=${property.city}`}
                className="text-sm text-blue-600 hover:underline font-medium">View more</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {similar.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
