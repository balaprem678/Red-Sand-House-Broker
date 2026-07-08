'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2, PlusSquare, Eye, Edit3, Trash2, ToggleLeft, ToggleRight,
  TrendingUp, Home, AlertTriangle, CheckCircle
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type PropertyApiItem = Partial<MyProperty> & {
  propertyType?: string;
  listingType?: string;
  bedroomCount?: number;
  image_urls?: string[];
  isActive?: boolean;
  viewsCount?: number;
  createdAt?: string;
  user_id?: string;
  user?: { id?: string };
};

interface MyProperty {
  id: string; title: string; property_type: string; listing_type: string;
  price: number; bedrooms?: number; city: string; images?: string[];
  is_active: boolean; views_count: number; created_at: string; userId?: string;
}

const PLACEHOLDER: Record<string, string> = {
  apartment: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=400',
  house: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=400',
  villa: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=400',
  plot: 'https://images.pexels.com/photos/440731/pexels-photo-440731.jpeg?auto=compress&cs=tinysrgb&w=400',
  commercial: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=400',
  pg: 'https://images.pexels.com/photos/1571468/pexels-photo-1571468.jpeg?auto=compress&cs=tinysrgb&w=400',
};

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
}

function normalizeProperty(item: PropertyApiItem): MyProperty {
  return {
    id: item.id ?? '',
    title: item.title ?? '',
    // Prisma returns camelCase (createdAt), REST may return snake_case (created_at)
    property_type: item.property_type ?? item.propertyType ?? 'apartment',
    listing_type: item.listing_type ?? item.listingType ?? 'sale',
    price: Number(item.price ?? 0),
    bedrooms: item.bedrooms ?? item.bedroomCount ?? undefined,
    city: item.city ?? '',
    images: Array.isArray(item.images) ? item.images : (Array.isArray(item.image_urls) ? item.image_urls : []),
    is_active: item.is_active ?? item.isActive ?? true,
    views_count: Number(item.views_count ?? item.viewsCount ?? 0),
    created_at: item.created_at ?? item.createdAt ?? new Date().toISOString(),
    userId: item.userId ?? item.user_id ?? item.user?.id,
  };
}

function getDashboardCacheKey(userId: string) {
  return `realnest_dashboard_properties_${userId}`;
}

function getDashboardDeletedKey(userId: string) {
  return `realnest_dashboard_deleted_properties_${userId}`;
}

function readDeletedPropertyIds(userId?: string) {
  if (!userId || typeof window === 'undefined') return new Set<string>();
  const raw = window.localStorage.getItem(getDashboardDeletedKey(userId));
  if (!raw) return new Set<string>();
  try {
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []);
  } catch {
    return new Set<string>();
  }
}

function writeDeletedPropertyIds(userId: string | undefined, ids: Set<string>) {
  if (!userId || typeof window === 'undefined') return;
  window.localStorage.setItem(getDashboardDeletedKey(userId), JSON.stringify(Array.from(ids)));
}

function propertyBelongsToUser(property: MyProperty, userId?: string) {
  if (!userId) return false;
  return !property.userId || property.userId === userId;
}

function filterVisibleUserProperties(properties: MyProperty[], userId?: string) {
  const deletedIds = readDeletedPropertyIds(userId);
  return properties.filter((property) => propertyBelongsToUser(property, userId) && !deletedIds.has(property.id));
}

function readCachedProperties(userId?: string) {
  if (!userId || typeof window === 'undefined') return [];
  const raw = window.localStorage.getItem(getDashboardCacheKey(userId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? filterVisibleUserProperties(parsed.map(normalizeProperty), userId) : [];
  } catch {
    return [];
  }
}

function writeCachedProperties(userId: string | undefined, properties: MyProperty[]) {
  if (!userId || typeof window === 'undefined') return;
  window.localStorage.setItem(getDashboardCacheKey(userId), JSON.stringify(properties));
}

function mergeProperties(primary: MyProperty[], fallback: MyProperty[]) {
  const byId = new Map<string, MyProperty>();
  [...fallback, ...primary].forEach((property) => {
    if (property.id) byId.set(property.id, property);
  });
  return Array.from(byId.values());
}

export default function DashboardPage() {
  const { user, loading, getToken } = useAuth();
  const userId = user?.id;
  const router = useRouter();
  const [properties, setProperties] = useState<MyProperty[]>([]);
  const [fetching, setFetching] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchMyProperties = useCallback(async (skipShimmer = false) => {
    const token = getToken();
    if (!token) return;
    if (!skipShimmer) {
      setFetching(true);
    }
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/properties/mine?t=${Date.now()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
        },
        cache: 'no-store'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to fetch listings');
      const serverProperties = Array.isArray(data?.data) ? data.data.map(normalizeProperty) : [];
      const cached = readCachedProperties(userId);
      const normalized = filterVisibleUserProperties(mergeProperties(serverProperties, cached), userId);
      writeCachedProperties(userId, normalized);
      setProperties(normalized);
    } catch {
      const cached = readCachedProperties(userId);
      setProperties(cached);
    } finally {
      setFetching(false);
    }
  }, [getToken, userId]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
      return;
    }
    if (!loading && user) {
      let hasJustPosted = false;
      const cached = readCachedProperties(user.id);
      if (cached.length > 0) {
        queueMicrotask(() => {
          setProperties(cached);
          setFetching(false);
        });
      }
      const storedProperty = typeof window !== 'undefined' ? window.sessionStorage.getItem('justPostedProperty') : null;
      if (storedProperty) {
        try {
          const parsed = JSON.parse(storedProperty) as PropertyApiItem;
          const normalized = normalizeProperty({ ...parsed, userId: parsed.userId ?? user.id });
          const belongsToUser = propertyBelongsToUser(normalized, user.id);
          if (belongsToUser) {
            const merged = mergeProperties([normalized], cached);
            queueMicrotask(() => setProperties(merged));
            writeCachedProperties(user.id, merged);
          }
          queueMicrotask(() => setFetching(false));
          hasJustPosted = true;
        } catch {
          // ignore invalid stored data
        }
        window.sessionStorage.removeItem('justPostedProperty');
      }
      queueMicrotask(() => fetchMyProperties(hasJustPosted));
    }
  }, [loading, user, fetchMyProperties, router]);

  const toggleActive = async (id: string, current: boolean) => {
    const token = getToken();
    if (!token) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(`${apiUrl}/api/properties/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ is_active: !current }),
    });
    if (res.ok) {
      setProperties((ps) => {
        const updated = ps.map((p) => p.id === id ? { ...p, is_active: !current } : p);
        writeCachedProperties(userId, updated);
        return updated;
      });
      showToast(current ? 'Listing deactivated' : 'Listing activated', 'success');
    }
  };

  const deleteProperty = async (id: string) => {
    const token = getToken();
    if (!token) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(`${apiUrl}/api/properties/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) {
      setProperties((ps) => {
        const updated = ps.filter((p) => p.id !== id);
        const deletedIds = readDeletedPropertyIds(userId);
        deletedIds.add(id);
        writeDeletedPropertyIds(userId, deletedIds);
        writeCachedProperties(userId, updated);
        return updated;
      });
      showToast('Listing deleted successfully', 'success');
    } else {
      showToast('Failed to delete listing', 'error');
    }
    setDeleteId(null);
  };

  if (loading || (fetching && properties.length === 0)) {
    return (
      <div className="pt-16 min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="shimmer h-8 rounded w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => <div key={i} className="shimmer h-24 rounded-2xl" />)}
          </div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <div key={i} className="shimmer h-28 rounded-2xl" />)}
          </div>
        </div>
      </div>
    );
  }

  const activeCount = properties.filter((p) => p.is_active).length;
  const totalViews = properties.reduce((s, p) => s + p.views_count, 0);

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium transition-all ${
          toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
            <p className="text-gray-500 text-sm mt-0.5">Welcome back, {user?.name}</p>
          </div>
          <Link href="/post-property"
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
            <PlusSquare className="w-4 h-4" /> Post Property
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Building2, label: 'Total Listings', value: properties.length, color: 'bg-blue-50 text-blue-600' },
            { icon: Home, label: 'Active Listings', value: activeCount, color: 'bg-green-50 text-green-600' },
            { icon: Eye, label: 'Total Views', value: totalViews.toLocaleString(), color: 'bg-amber-50 text-amber-600' },
            { icon: TrendingUp, label: 'Inactive', value: properties.length - activeCount, color: 'bg-gray-50 text-gray-600' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Listings */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">My Listings</h2>
          </div>

          {properties.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Building2 className="w-14 h-14 mx-auto text-gray-200 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-1">No listings yet</h3>
              <p className="text-gray-400 text-sm mb-6">Start by posting your first property listing</p>
              <Link href="/post-property"
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                <PlusSquare className="w-4 h-4" /> Post Your First Property
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {properties.map((p) => {
                const img = (p.images && p.images.length > 0 && p.images[0])
                  ? p.images[0]
                  : (PLACEHOLDER[p.property_type] ?? PLACEHOLDER.apartment);
                const listedDate = p.created_at ? new Date(p.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
                return (
                  <div key={p.id} className="flex items-start gap-4 p-5 hover:bg-gray-50/70 transition-colors">
                    {/* Thumbnail */}
                    <div className="relative w-24 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt={p.title} className="w-full h-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER.apartment; }} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold text-gray-900 text-sm truncate max-w-xs">{p.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 font-medium ${
                          p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {p.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 font-medium ${
                          p.listing_type === 'rent' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          For {p.listing_type === 'rent' ? 'Rent' : 'Sale'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 capitalize">
                        {p.city}{p.property_type ? ` · ${p.property_type}` : ''}
                        {p.bedrooms != null ? ` · ${p.bedrooms} BHK` : ''}
                      </p>
                      <p className="text-sm font-bold text-gray-900 mt-1">{formatPrice(p.price)}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{p.views_count} views</span>
                        {listedDate && <span>Listed {listedDate}</span>}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Link href={`/listings/${p.id}`}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View listing">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link href={`/post-property?edit=${p.id}`}
                        className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit listing">
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button onClick={() => toggleActive(p.id, p.is_active)}
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title={p.is_active ? 'Deactivate listing' : 'Activate listing'}>
                        {p.is_active ? <ToggleRight className="w-4 h-4 text-green-500" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      <button onClick={() => setDeleteId(p.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete listing">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete confirm modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Delete Listing?</h3>
            <p className="text-gray-500 text-sm text-center mb-6">This will permanently delete the listing and all its data. This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button onClick={() => deleteProperty(deleteId)}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
