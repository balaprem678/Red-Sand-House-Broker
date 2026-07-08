
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Info, MapPin, DollarSign, Image as ImageIcon, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

const PROPERTY_TYPES = ['apartment', 'house', 'villa', 'plot', 'commercial', 'pg'];
const LISTING_TYPES = ['sale', 'rent'];
const AMENITIES = ['Parking', 'Gym', 'Swimming Pool', 'Security', 'Power Backup', 'Lift', 'Garden', 'Clubhouse', 'Wi-Fi', 'Water Supply', 'Gas Pipeline', 'Intercom', 'CCTV', 'Modular Kitchen', 'Balcony'];
const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad', 'Noida', 'Gurugram', 'Jaipur', 'Lucknow', 'Surat', 'Kochi', 'Chandigarh'];

interface FormData {
  title: string; description: string; property_type: string; listing_type: string;
  price: string; bedrooms: string; bathrooms: string; area_sqft: string;
  city: string; locality: string; address: string; amenities: string[]; images: string;
}

type SubmittedProperty = {
  id: string;
  userId?: string;
  user_id?: string;
  [key: string]: unknown;
};

const INITIAL: FormData = {
  title: '', description: '', property_type: 'apartment', listing_type: 'sale',
  price: '', bedrooms: '', bathrooms: '', area_sqft: '',
  city: '', locality: '', address: '', amenities: [], images: '',
};

const STEPS = [
  { id: 1, title: 'Basic Details', icon: Info },
  { id: 2, title: 'Location', icon: MapPin },
  { id: 3, title: 'Pricing', icon: DollarSign },
  { id: 4, title: 'Photos & Amenities', icon: ImageIcon },
];

function getDashboardCacheKey(userId: string) {
  return `realnest_dashboard_properties_${userId}`;
}

function getDashboardDeletedKey(userId: string) {
  return `realnest_dashboard_deleted_properties_${userId}`;
}

function cacheSubmittedProperty(userId: string | undefined, property: SubmittedProperty | null | undefined) {
  if (!userId || typeof window === 'undefined' || !property?.id) return;

  const normalized = { ...property, userId: property.userId ?? property.user_id ?? userId };
  const cacheKey = getDashboardCacheKey(userId);
  const rawCached = window.localStorage.getItem(cacheKey);
  let cached: SubmittedProperty[] = [];

  try {
    const parsed = rawCached ? JSON.parse(rawCached) : [];
    cached = Array.isArray(parsed) ? parsed.filter((item): item is SubmittedProperty => Boolean(item?.id)) : [];
  } catch {
    cached = [];
  }

  const next = [normalized, ...cached.filter((item) => item?.id !== normalized.id)];
  window.localStorage.setItem(cacheKey, JSON.stringify(next));

  const deletedKey = getDashboardDeletedKey(userId);
  const rawDeleted = window.localStorage.getItem(deletedKey);
  try {
    const parsed = rawDeleted ? JSON.parse(rawDeleted) : [];
    if (Array.isArray(parsed)) {
      window.localStorage.setItem(deletedKey, JSON.stringify(parsed.filter((id) => id !== normalized.id)));
    }
  } catch {
    window.localStorage.removeItem(deletedKey);
  }
}

export default function PostPropertyClient() {
  const { user, loading, getToken } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [loadingEdit, setLoadingEdit] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login');
  }, [loading, user, router]);

  useEffect(() => {
    if (!editId) return;
    queueMicrotask(() => setLoadingEdit(true));
    const token = getToken();
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    fetch(`${apiUrl}/api/properties/${editId}`, { headers })
      .then((r) => r.json())
      .then((d) => {
        if (d.data) {
          const p = d.data;
          setForm({
            title: p.title ?? '', description: p.description ?? '',
            property_type: p.property_type ?? 'apartment', listing_type: p.listing_type ?? 'sale',
            price: String(p.price ?? ''), bedrooms: String(p.bedrooms ?? ''),
            bathrooms: String(p.bathrooms ?? ''), area_sqft: String(p.area_sqft ?? ''),
            city: p.city ?? '', locality: p.locality ?? '', address: p.address ?? '',
            amenities: p.amenities ?? [], images: (p.images ?? []).join('\n'),
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoadingEdit(false));
  }, [editId, getToken]);

  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const toggleAmenity = (a: string) =>
    setForm((f) => ({ ...f, amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a] }));

  const validate = () => {
    if (!form.title || form.title.length < 10) return 'Title must be at least 10 characters';
    if (!form.city) return 'City is required';
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) return 'Valid price is required';
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) return setError(err);
    setSubmitting(true); setError('');
    const token = getToken();
    const currentUserId = user?.id;
    if (!token || !currentUserId) { router.push('/auth/login'); return; }

    const imageUrls = form.images.split('\n').map((u) => u.trim()).filter(Boolean);
    const payload = {
      title: form.title, description: form.description || undefined,
      property_type: form.property_type, listing_type: form.listing_type,
      price: Number(form.price),
      bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
      area_sqft: form.area_sqft ? Number(form.area_sqft) : undefined,
      city: form.city, locality: form.locality || undefined, address: form.address || undefined,
      amenities: form.amenities, images: imageUrls,
    };

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(editId ? `${apiUrl}/api/properties/${editId}` : `${apiUrl}/api/properties`, {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Failed to submit'); setSubmitting(false); }
    else {
      if (typeof window !== 'undefined' && data?.data) {
        const propertyForUser = { ...data.data, userId: data.data.userId ?? currentUserId } as SubmittedProperty;
        cacheSubmittedProperty(currentUserId, propertyForUser);
        window.sessionStorage.setItem('justPostedProperty', JSON.stringify(propertyForUser));
      }
      setSubmitState('success');
      setTimeout(() => router.push('/dashboard'), 1500);
    }
  };

  if (loading || loadingEdit) {
    return (
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="shimmer w-16 h-16 rounded-full mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (submitState === 'success') {
    return (
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{editId ? 'Listing Updated!' : 'Listing Posted!'}</h2>
          <p className="text-gray-500">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/dashboard" className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{editId ? 'Edit Listing' : 'Post a Property'}</h1>
            <p className="text-gray-500 text-sm">Fill in the details to list your property</p>
          </div>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute left-0 right-0 top-5 h-0.5 bg-gray-200 z-0" />
          {STEPS.map(({ id, title, icon: Icon }) => (
            <button key={id} onClick={() => id < step && setStep(id)}
              className={`relative z-10 flex flex-col items-center gap-1.5 ${id < step ? 'cursor-pointer' : 'cursor-default'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                step === id ? 'bg-blue-600 text-white shadow-md shadow-blue-200' :
                step > id ? 'bg-green-500 text-white' : 'bg-white text-gray-400 border-2 border-gray-200'
              }`}>
                {step > id ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${step === id ? 'text-blue-600' : step > id ? 'text-green-600' : 'text-gray-400'}`}>
                {title}
              </span>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm mb-5">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" /> {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Property Title *</label>
                <input type="text" value={form.title} onChange={set('title')}
                  placeholder="e.g. Spacious 3BHK Apartment with Sea View in Bandra"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <p className="text-xs text-gray-400 mt-1">{form.title.length}/200 characters (min. 10)</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea value={form.description} onChange={set('description')} rows={4}
                  placeholder="Describe the property's key features, surroundings, and unique selling points..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Property Type *</label>
                  <select value={form.property_type} onChange={set('property_type')}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Listing For *</label>
                  <div className="flex gap-2">
                    {LISTING_TYPES.map((t) => (
                      <button key={t} type="button" onClick={() => setForm((f) => ({ ...f, listing_type: t }))}
                        className={`flex-1 py-3 rounded-xl text-sm font-semibold border transition-all ${
                          form.listing_type === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
                        }`}>
                        {t === 'sale' ? 'Sale' : 'Rent'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Bedrooms</label>
                  <input type="number" value={form.bedrooms} onChange={set('bedrooms')} min="0" max="20"
                    placeholder="e.g. 3"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Bathrooms</label>
                  <input type="number" value={form.bathrooms} onChange={set('bathrooms')} min="0" max="20"
                    placeholder="e.g. 2"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
                <select value={form.city} onChange={set('city')}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select City</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Locality / Area</label>
                <input type="text" value={form.locality} onChange={set('locality')}
                  placeholder="e.g. Bandra West, Koramangala"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Address</label>
                <textarea value={form.address} onChange={set('address')} rows={3}
                  placeholder="Street address, landmark, pincode..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {form.listing_type === 'rent' ? 'Monthly Rent (₹) *' : 'Sale Price (₹) *'}
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                  <input type="number" value={form.price} onChange={set('price')} min="1"
                    placeholder={form.listing_type === 'rent' ? 'e.g. 25000' : 'e.g. 7500000'}
                    className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                {form.price && !isNaN(Number(form.price)) && (
                  <p className="text-xs text-blue-600 mt-1 font-medium">
                    {Number(form.price) >= 10000000 ? `₹${(Number(form.price) / 10000000).toFixed(2)} Crore`
                      : Number(form.price) >= 100000 ? `₹${(Number(form.price) / 100000).toFixed(2)} Lakh`
                      : `₹${Number(form.price).toLocaleString('en-IN')}`}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Area (Square Feet)</label>
                <input type="number" value={form.area_sqft} onChange={set('area_sqft')} min="1"
                  placeholder="e.g. 1200"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              {form.price && form.area_sqft && Number(form.area_sqft) > 0 && (
                <div className="bg-blue-50 rounded-xl p-4">
                  <p className="text-sm text-blue-700">
                    Price per sqft: <span className="font-bold">₹{Math.round(Number(form.price) / Number(form.area_sqft)).toLocaleString('en-IN')}</span>
                  </p>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Image URLs</label>
                <textarea value={form.images} onChange={set('images')} rows={4}
                  placeholder={"Paste one image URL per line\nhttps://example.com/image1.jpg\nhttps://example.com/image2.jpg"}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono" />
                <p className="text-xs text-gray-400 mt-1">Add one image URL per line. Use any direct public image URL (e.g. from Pexels, Unsplash, Imgur, Supabase).</p>

                {/* Live Image Preview */}
                {form.images.split('\n').map((u) => u.trim()).filter(Boolean).length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-gray-500 mb-2">Image Preview ({form.images.split('\n').map((u) => u.trim()).filter(Boolean).length} image{form.images.split('\n').map((u) => u.trim()).filter(Boolean).length > 1 ? 's' : ''})</p>
                    <div className="flex flex-wrap gap-3">
                      {form.images.split('\n').map((u) => u.trim()).filter(Boolean).map((url, i) => (
                        <div key={i} className="relative w-24 h-20 rounded-xl overflow-hidden border-2 border-gray-200 bg-gray-100 flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Preview ${i + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent && !parent.querySelector('.img-error')) {
                                const errDiv = document.createElement('div');
                                errDiv.className = 'img-error absolute inset-0 flex flex-col items-center justify-center text-red-400 p-1';
                                errDiv.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg><span style="font-size:9px;text-align:center">Invalid URL</span>';
                                parent.appendChild(errDiv);
                              }
                            }}
                          />
                          <div className="absolute bottom-1 right-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded-full font-medium">
                            {i + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AMENITIES.map((a) => (
                    <button key={a} type="button" onClick={() => toggleAmenity(a)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                        form.amenities.includes(a) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
                      }`}>
                      <CheckCircle className={`w-3.5 h-3.5 ${form.amenities.includes(a) ? 'text-white' : 'text-gray-300'}`} />
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-8 pt-5 border-t border-gray-100">
            <button onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}
              className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              Previous
            </button>
            {step < 4 ? (
              <button onClick={() => setStep((s) => s + 1)}
                className="px-8 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                Next Step
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting}
                className="px-8 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {submitting ? 'Submitting...' : editId ? 'Update Listing' : 'Post Listing'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
