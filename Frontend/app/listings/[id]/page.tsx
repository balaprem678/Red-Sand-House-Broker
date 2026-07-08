import { Metadata } from 'next';
import PropertyDetailClient from './PropertyDetailClient';
import { createClient } from '@supabase/supabase-js';

async function fetchProperty(id: string) {
  try {
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data } = await client
      .from('properties')
      .select('*,user_profiles(name,phone,avatar_url)')
      .eq('id', id)
      .eq('is_active', true)
      .maybeSingle();
    return data;
  } catch {
    return null;
  }
}

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const property = await fetchProperty(params.id);
  if (!property) return { title: 'Property Not Found | RealNest' };

  const price = formatPrice(property.price);
  const title = `${property.title} - ${price} in ${property.city}`;
  const description = property.description
    ? property.description.slice(0, 155)
    : `${property.bedrooms ? property.bedrooms + ' BHK ' : ''}${property.property_type} for ${property.listing_type} in ${property.city}${property.locality ? ', ' + property.locality : ''}. ${price}${property.listing_type === 'rent' ? '/month' : ''}.`;

  const imageUrl = property.images?.[0] ?? 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1200';

  return {
    title,
    description,
    keywords: [property.city, property.locality, property.property_type, 'property', property.listing_type === 'rent' ? 'for rent' : 'for sale', 'real estate india'],
    openGraph: { title, description, images: [{ url: imageUrl, width: 1200, height: 630, alt: title }], type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images: [imageUrl] },
    alternates: { canonical: `/listings/${params.id}` },
  };
}

export default async function PropertyDetailPage({ params }: { params: { id: string } }) {
  const property = await fetchProperty(params.id);
  return <PropertyDetailClient propertyId={params.id} initialProperty={property} />;
}
