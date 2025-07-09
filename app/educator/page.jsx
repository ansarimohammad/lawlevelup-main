'use client';

import { useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/redux/hooks';
import { ROLES } from '@/lib/auth-client';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function EducatorDashboard() {
  const { isLoaded, userId } = useAuth();
  const router = useRouter();
  const { userData, loading } = useAppSelector(state => state.user);

  useEffect(() => {
    if (isLoaded && !loading && userData) {
      // If user is not an educator, redirect to home
      if (userData.role !== ROLES.EDUCATOR && userData.role !== ROLES.ADMIN) {
        router.push('/');
      }
    }
  }, [isLoaded, loading, userData, router]);

  return (
    <ProtectedRoute requiredRole={ROLES.EDUCATOR}>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Educator Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">My Courses</h2>
            <p className="text-gray-600 mb-4">Manage your existing courses or create new ones.</p>
            <button 
              onClick={() => router.push('/educator/my-courses')}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              View Courses
            </button>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Add New Course</h2>
            <p className="text-gray-600 mb-4">Create a new course with lessons and materials.</p>
            <button 
              onClick={() => router.push('/educator/add-course')}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Create Course
            </button>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Students</h2>
            <p className="text-gray-600 mb-4">View students enrolled in your courses.</p>
            <button 
              onClick={() => router.push('/educator/students')}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              View Students
            </button>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
} 