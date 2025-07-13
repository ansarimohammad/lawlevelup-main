'use client';

import { useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

export default function EnrollButton({ courseId, courseTitle, originalPrice, discountedPrice }) {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Function to clean up old pending purchases
  const cleanupPendingPurchases = async () => {
    try {
      const response = await fetch('/api/cleanup/pending-purchases');
      const data = await response.json();
      console.log('Cleanup response:', data);
    } catch (error) {
      console.error('Error cleaning up pending purchases:', error);
    }
  };

  const handleEnrollClick = async () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      // Redirect to sign in if not authenticated
      router.push('/auth/sign-in');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      // Clean up old pending purchases
      await cleanupPendingPurchases();
      
      console.log('Enrolling in course:', courseId);

      // First, test if API routes are working
      console.log('Testing API route with /api/test/purchase');
      const testResponse = await fetch('/api/test/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ test: true, courseId }),
      });
      
      console.log('Test response status:', testResponse.status);
      const testData = await testResponse.json();
      console.log('Test response data:', testData);
      
      // Now make the actual purchase request
      console.log('Sending request to /api/courses/purchase');
      const response = await fetch('/api/courses/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courseId }),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error response:', errorData);
        throw new Error(errorData.message || `Failed with status ${response.status}`);
      }

      const data = await response.json();
      console.log('Response data:', data);
      
      if (data.success && data.session_url) {
        // Redirect to Stripe checkout
        console.log('Redirecting to Stripe checkout:', data.session_url);
        window.location.href = data.session_url;
      } else {
        throw new Error('No session URL returned from server');
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
      setError(error.message || 'Failed to enroll in course. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleEnrollClick}
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-medium text-lg transition-colors duration-200 flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Enroll Now
          </>
        )}
      </button>
      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
    </div>
  );
} 