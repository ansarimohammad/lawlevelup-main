'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

export default function EnrollButton({ courseId, courseTitle, originalPrice, discountedPrice }) {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);

  // Check if user is already enrolled in this course
  useEffect(() => {
    const checkEnrollmentStatus = async () => {
      if (!isLoaded || !isSignedIn) {
        setCheckingEnrollment(false);
        return;
      }

      try {
        const response = await fetch('/api/user/enrollments', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          const enrolledCourses = data.enrolledCourses || [];
          const alreadyEnrolled = enrolledCourses.some(course => course._id === courseId);
          setIsEnrolled(alreadyEnrolled);
        }
      } catch (error) {
        console.error('Error checking enrollment status:', error);
      } finally {
        setCheckingEnrollment(false);
      }
    };

    checkEnrollmentStatus();
  }, [isLoaded, isSignedIn, courseId]);

  // Function to clean up old pending purchases
  const cleanupPendingPurchases = async () => {
    try {
      await fetch('/api/cleanup/pending-purchases');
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

    // If already enrolled, redirect to my-enrollments page
    if (isEnrolled) {
      router.push('/my-enrollments');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      // Clean up old pending purchases
      await cleanupPendingPurchases();
      
      // Make the purchase request
      const response = await fetch('/api/courses/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courseId }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed with status ${response.status}`);
      }

      const data = await response.json();
      
      console.log('Purchase response:', data);
      
      if (data.success && data.checkoutUrl) {
        // Redirect to Stripe checkout (new API response)
        window.location.href = data.checkoutUrl;
      } else if (data.success && data.session_url) {
        // Backward compatibility with old API response
        window.location.href = data.session_url;
      } else {
        throw new Error('No checkout URL returned from server');
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
      setError(error.message || 'Failed to enroll in course. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingEnrollment) {
    return (
      <div className="w-full bg-gray-300 text-white py-3 px-6 rounded-lg font-medium text-lg flex items-center justify-center gap-2 shadow-lg">
        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Loading...
      </div>
    );
  }

  if (isEnrolled) {
    return (
      <div>
        <button
          onClick={() => router.push('/my-enrollments')}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium text-lg transition-colors duration-200 flex items-center justify-center gap-2 shadow-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Already Enrolled
        </button>
      </div>
    );
  }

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