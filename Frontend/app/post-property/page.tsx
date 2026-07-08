
import { Suspense } from 'react';
import PostPropertyClient from './PostPropertyClient';

export const metadata = {
  title: 'Post a Property',
  description: 'List your property for sale or rent on RealNest and reach thousands of potential buyers and tenants.',
};

export default function PostPropertyPage() {
  return (
    <Suspense fallback={
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="shimmer w-12 h-12 rounded-full" />
      </div>
    }>
      <PostPropertyClient />
    </Suspense>
  );
}
