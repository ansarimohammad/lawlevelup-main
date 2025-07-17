'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EducatorPage() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to the dashboard page
    router.push('/educator/dashboard');
  }, [router]);
  
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
} 