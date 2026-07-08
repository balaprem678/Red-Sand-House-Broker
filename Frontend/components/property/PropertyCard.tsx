'use client';

import Link from 'next/link';
import {
  MapPin,
  BedDouble,
  Bath,
  Expand,
  Eye,
} from 'lucide-react';

interface Property {
  id: string;
  title: string;
  city: string;
  locality?: string;
  property_type: string;
  listing_type: string;
  price: number;
  bedrooms?: number;
  bathrooms?: number;
  area_sqft?: number;
  images?: string[];
  views?: number;
}

interface PropertyCardProps {
  property: Property;
}

export default function PropertyCard({ property }: PropertyCardProps) {

  const imageUrl =
    property.images?.[0] ||
    'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1200';


  const formatPrice = (price: number) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    }

    if (price >= 100000) {
      return `₹${(price / 100000).toFixed(2)} L`;
    }

    return `₹${price.toLocaleString('en-IN')}`;
  };


  return (
    <Link
      href={`/listings/${property.id}`}
      className="
        group block overflow-hidden 
        rounded-3xl 
        border border-gray-200 
        bg-white 
        shadow-sm 
        transition-all 
        duration-300 
        hover:-translate-y-1 
        hover:shadow-lg
      "
    >

      {/* IMAGE SECTION */}
      <div className="relative h-45 overflow-hidden">

        <img
          src={imageUrl}
          alt={property.title}
          className="
            h-full w-full 
            object-cover 
            transition duration-500 
            group-hover:scale-105
          "/>


        {/* Image Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />


        {/* LEFT BADGES */}
        <div className="absolute top-4 left-4 flex gap-2">

          <span
            className={`
    rounded-full
    px-3 py-1.5
    text-xs
    font-semibold
    text-white
    shadow
    capitalize
    ${property.listing_type === 'rent'
                ? 'bg-green-600'
                : 'bg-blue-600'
              }
  `}
          >
            {property.listing_type === 'rent'
              ? 'For Rent'
              : 'For Sale'}
          </span>


          <span
            className="
            rounded-full 
            bg-white 
            px-3 py-1.5 
            text-xs 
            font-medium 
            text-gray-700
            shadow
            text-transform: capitalize
            "
          >
            {property.property_type}
          </span>

        </div>



        {/* VIEW COUNT */}
        <div
          className="
            absolute top-4 right-4
            flex items-center gap-1.5
            rounded-full
            bg-black/50
            px-3 py-1.5
            text-xs
            text-white
            backdrop-blur
          "
        >
          <Eye size={14} />
          {property.views ?? 247}
        </div>


      </div>



      {/* CONTENT SECTION */}
      <div className="p-5">


        {/* PRICE */}
        <h2
          className="
            text-2xl 
            font-bold 
            text-blue-600
          "
        >
          {formatPrice(property.price)}
        </h2>



        {/* TITLE */}
        <h3
          className="
            mt-3
            text-base
            font-semibold
            leading-6
            text-gray-900
            line-clamp-2
          "
        >
          {property.title}
        </h3>



        {/* LOCATION */}
        <div
          className="
            mt-2
            flex
            items-center
            gap-1.5
            text-sm
            text-gray-500
          "
        >

          <MapPin size={15} />

          <span>
            {property.locality ?? property.city}, {property.city}
          </span>

        </div>



        {/* DIVIDER */}
        <div className="my-5 border-t border-gray-200" />



        {/* PROPERTY DETAILS */}
        <div
          className="
            flex
            items-center
            text-sm
            gap-2
            text-gray-600
          "
        >


          <div className="flex items-center gap-1.5">
            <BedDouble size={15} />
            <span>
              {property.bedrooms ?? 0} Beds
            </span>
          </div>



          <div className="flex items-center gap-1.5">
            <Bath size={15} />
            <span>
              {property.bathrooms ?? 0} Baths
            </span>
          </div>



          <div className="flex items-center gap-1.5">
            <Expand size={15} />
            <span>
              {property.area_sqft?.toLocaleString() ?? 0} sqft
            </span>
          </div>


        </div>


      </div>


    </Link>
  );
}