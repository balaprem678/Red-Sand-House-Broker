import { Suspense } from 'react';
import ListingsClient from './ListingsClient';

export const metadata = {
  title: 'Browse Properties',
  description: 'Search and filter thousands of verified properties for sale and rent across India.',
};

export default function ListingsPage() {
  return (
    <Suspense fallback={<div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="shimmer w-12 h-12 rounded-full" />
    </div>}>
      <ListingsClient />
    </Suspense>
  );
}
