'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useAppSelector, useAppDispatch } from '@/redux/hooks';
import { ROLES } from '@/lib/auth-client';
import { fetchUserData, setFallbackUserData } from '@/redux/slices/userSlice';

/**
 * Protected route component that checks if the user is authenticated and has the required role
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @param {string} props.requiredRole - Required role to access the route
 * @returns {React.ReactNode} - The protected route
 */
export default function ProtectedRoute({ 
  children, 
  requiredRole = ROLES.STUDENT 
}) {
  const { isLoaded, userId } = useAuth();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const { userData, loading, status, error } = useAppSelector(state => state.user);
  const [checkAttempts, setCheckAttempts] = useState(0);
  const [timeoutId, setTimeoutId] = useState(null);

  // Debug info
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('ProtectedRoute debug:', {
        isLoaded,
        userId,
        userData: userData ? { 
          id: userData._id, 
          role: userData.role,
          fallback: userData._fallback || userData._local
        } : null,
        loading,
        status,
        requiredRole,
        checkAttempts,
        error
      });
    }
  }, [isLoaded, userId, userData, loading, status, requiredRole, checkAttempts, error]);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [timeoutId]);

  useEffect(() => {
    // If Clerk is loaded and user is not authenticated, redirect to sign in
    if (isLoaded && !userId) {
      console.log('ProtectedRoute: User not authenticated, redirecting to sign in');
      router.push('/auth/sign-in');
      return;
    }

    // If user data is loaded from Redux, check role
    if (isLoaded && userId && userData && !loading) {
      const userRole = userData.role || ROLES.STUDENT;
      console.log(`ProtectedRoute: Checking authorization: User role ${userRole}, Required role ${requiredRole}`);
      
      // Check if user has required role
      if (
        (requiredRole === ROLES.ADMIN && userRole === ROLES.ADMIN) ||
        (requiredRole === ROLES.EDUCATOR && (userRole === ROLES.EDUCATOR || userRole === ROLES.ADMIN)) ||
        requiredRole === ROLES.STUDENT
      ) {
        console.log('ProtectedRoute: User authorized');
        setIsAuthorized(true);
      } else {
        // Redirect to home if not authorized
        console.log('ProtectedRoute: User not authorized, redirecting to home');
        router.push('/');
      }
    } else if (isLoaded && userId && !userData && status !== 'loading' && checkAttempts < 3) {
      // If user data is not loaded yet, try to fetch it
      console.log(`ProtectedRoute: Attempting to fetch user data (attempt ${checkAttempts + 1}/3)`);
      dispatch(fetchUserData(userId));
      setCheckAttempts(prev => prev + 1);
      
      // Set a timeout to use fallback data if fetch doesn't complete
      const id = setTimeout(() => {
        if (!userData && status !== 'succeeded') {
          console.warn('ProtectedRoute: Fetch timeout, using fallback data');
          dispatch(setFallbackUserData(userId));
        }
      }, 5000); // 5 second timeout
      
      setTimeoutId(id);
    } else if (isLoaded && userId && !userData && checkAttempts >= 3) {
      // If we've tried 3 times and still no data, use fallback
      console.warn('ProtectedRoute: Max attempts reached, using fallback data');
      dispatch(setFallbackUserData(userId));
    }
  }, [isLoaded, userId, userData, loading, requiredRole, router, dispatch, status, checkAttempts]);

  // Show loading state while checking authentication
  if (!isLoaded || loading || !isAuthorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        {process.env.NODE_ENV === 'development' && (
          <div className="text-sm text-gray-500">
            {!isLoaded ? 'Loading Clerk...' : 
             loading ? 'Loading user data...' : 
             !isAuthorized ? 'Checking authorization...' : 'Unknown state'}
          </div>
        )}
        {error && process.env.NODE_ENV === 'development' && (
          <div className="text-sm text-red-500 mt-2">
            Error: {error}
          </div>
        )}
      </div>
    );
  }

  // Render children if authorized
  return children;
} 