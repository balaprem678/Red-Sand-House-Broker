'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, Building2 } from 'lucide-react';
import PropertyCard from '@/components/property/PropertyCard';

const PROPERTY_TYPES = ['apartment', 'house', 'villa', 'plot', 'commercial', 'pg'];
const BEDROOM_OPTIONS = [1, 2, 3, 4, 5];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'oldest', label: 'Oldest First' },
];

interface Property {
  id: string; title: string; property_type: string; listing_type: string;
  price: number; bedrooms?: number; bathrooms?: number; area_sqft?: number;
  city: string; locality?: string; images?: string[]; views_count?: number; created_at: string;
}

function normalizeProperty(item: any): Property {
  return {
    id: item.id,
    title: item.title,
    property_type: item.property_type ?? item.propertyType ?? 'apartment',
    listing_type: item.listing_type ?? item.listingType ?? 'sale',
    price: Number(item.price ?? 0),
    bedrooms: item.bedrooms ?? item.bedroomCount,
    bathrooms: item.bathrooms ?? item.bathroomCount,
    area_sqft: item.area_sqft ?? item.areaSqft,
    city: item.city ?? '',
    locality: item.locality ?? item.area,
    images: item.images ?? item.image_urls ?? [],
    views_count: Number(item.views_count ?? item.viewsCount ?? 0),
    created_at: item.created_at ?? item.createdAt ?? '',
  };
}

interface Pagination {
  page: number; limit: number; total: number; total_pages: number; has_next: boolean; has_prev: boolean;
}

export default function ListingsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [properties, setProperties] = useState<Property[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') ?? '',
    city: searchParams.get('city') ?? '',
    listing_type: searchParams.get('listing_type') ?? '',
    property_type: searchParams.get('property_type') ?? '',
    min_price: searchParams.get('min_price') ?? '',
    max_price: searchParams.get('max_price') ?? '',
    bedrooms: searchParams.get('bedrooms') ?? '',
    sort: searchParams.get('sort') ?? 'newest',
    page: parseInt(searchParams.get('page') ?? '1'),
  });

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== 0) params.set(k, String(v));
    });
    params.set('limit', '200');
    params.set('show_all', 'true');
    // Add cache busting
    params.set('t', String(Date.now()));
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/properties?${params.toString()}`, {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
        },
        cache: 'no-store'
      });
      const data = await res.json();
      const normalized = Array.isArray(data?.data) ? data.data.map(normalizeProperty) : [];
      setProperties(normalized);
      setPagination(data.pagination ?? null);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const updateFilter = (key: string, value: string | number) => {
    const next = { ...filters, [key]: value, page: 1 };
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => { if (v !== '' && v !== 0) params.set(k, String(v)); });
    router.push(`/listings?${params.toString()}`, { scroll: false });
  };

  const clearFilters = () => {
    const cleared = { q: '', city: '', listing_type: '', property_type: '', min_price: '', max_price: '', bedrooms: '', sort: 'newest', page: 1 };
    setFilters(cleared);
    router.push('/listings');
  };

  const setPage = (p: number) => {
    const next = { ...filters, page: p };
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => { if (v !== '' && v !== 0) params.set(k, String(v)); });
    router.push(`/listings?${params.toString()}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeFilterCount = [filters.listing_type, filters.property_type, filters.min_price, filters.max_price, filters.bedrooms].filter(Boolean).length;

  const getPageNumbers = (total: number, current: number) => {
    const pages: (number | null)[] = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (current > 3) pages.push(null);
      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (current < total - 2) pages.push(null);
      pages.push(total);
    }
    return pages;
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" value={filters.q}
              onChange={(e) => updateFilter('q', e.target.value)}
              placeholder="Search by title, city, locality..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" />
          </div>

          <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
            {[['', 'All'], ['sale', 'Buy'], ['rent', 'Rent']].map(([v, l]) => (
              <button key={v} onClick={() => updateFilter('listing_type', v)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${filters.listing_type === v ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
                {l}
              </button>
            ))}
          </div>

          <button onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">{activeFilterCount}</span>
            )}
          </button>

          <select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50">
            {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {filtersOpen && (
          <div className="border-t border-gray-100 bg-gray-50 px-4 sm:px-6 py-4">
            <div className="max-w-7xl mx-auto flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Property Type</label>
                <div className="flex flex-wrap gap-2">
                  {PROPERTY_TYPES.map((t) => (
                    <button key={t} onClick={() => updateFilter('property_type', filters.property_type === t ? '' : t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${filters.property_type === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">City</label>
                <input type="text" value={filters.city} onChange={(e) => updateFilter('city', e.target.value)}
                  placeholder="e.g. Mumbai"
                  className="w-32 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Min Price (₹)</label>
                <input type="number" value={filters.min_price} onChange={(e) => updateFilter('min_price', e.target.value)}
                  placeholder="e.g. 5000000"
                  className="w-36 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Max Price (₹)</label>
                <input type="number" value={filters.max_price} onChange={(e) => updateFilter('max_price', e.target.value)}
                  placeholder="e.g. 20000000"
                  className="w-36 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Bedrooms</label>
                <div className="flex gap-1.5">
                  {BEDROOM_OPTIONS.map((b) => (
                    <button key={b} onClick={() => updateFilter('bedrooms', filters.bedrooms === String(b) ? '' : String(b))}
                      className={`w-8 h-8 rounded-lg text-xs font-medium border transition-all ${filters.bedrooms === String(b) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'}`}>
                      {b}+
                    </button>
                  ))}
                </div>
              </div>

              {activeFilterCount > 0 && (
                <button onClick={clearFilters}
                  className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800 font-medium px-3 py-2 border border-red-200 rounded-xl bg-red-50 hover:bg-red-100 transition-colors">
                  <X className="w-3.5 h-3.5" /> Clear filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-gray-600">
            {loading
              ? <span className="inline-block w-32 h-4 shimmer rounded" />
              : <><span className="font-semibold text-gray-900">{pagination?.total?.toLocaleString() ?? 0}</span> properties found</>}
          </p>
          {filters.q && <p className="text-sm text-gray-500">Search: "<span className="font-medium text-gray-900">{filters.q}</span>"</p>}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100">
                <div className="shimmer h-48" />
                <div className="p-4 space-y-3">
                  <div className="shimmer h-4 rounded w-2/3" />
                  <div className="shimmer h-3 rounded w-full" />
                  <div className="shimmer h-3 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-24">
            <Building2 className="w-16 h-16 mx-auto text-gray-200 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No properties found</h3>
            <p className="text-gray-400 mb-6">Try adjusting your search filters</p>
            <button onClick={clearFilters} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {properties.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>

            {pagination && pagination.total_pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button onClick={() => setPage(pagination.page - 1)} disabled={!pagination.has_prev}
                  className="p-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex gap-1">
                  {getPageNumbers(pagination.total_pages, pagination.page).map((p, i) =>
                    p === null ? (
                      <span key={`e${i}`} className="px-3 py-2 text-gray-400 text-sm">...</span>
                    ) : (
                      <button key={p} onClick={() => setPage(p)}
                        className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${pagination.page === p ? 'bg-blue-600 text-white shadow-sm' : 'border border-gray-200 text-gray-700 hover:bg-gray-100'}`}>
                        {p}
                      </button>
                    )
                  )}
                </div>
                <button onClick={() => setPage(pagination.page + 1)} disabled={!pagination.has_next}
                  className="p-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="text-sm text-gray-500 ml-2">Page {pagination.page} of {pagination.total_pages}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
