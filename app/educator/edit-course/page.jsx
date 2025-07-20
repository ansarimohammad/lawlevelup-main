'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EditCoursePage() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to my courses page if no course ID is provided
    router.push('/educator/my-courses');
  }, [router]);
  
  // Show a loading state while redirecting
  return (
    <div className="flex items-center justify-center min-h-[500px]">
      <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
} 