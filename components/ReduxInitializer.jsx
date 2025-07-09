'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { fetchUserData, setLoading, setFallbackUserData } from '@/redux/slices/userSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

/**
 * Component that initializes Redux with user data from Clerk
 * Should be placed high in the component tree
 */
export default function ReduxInitializer() {
  const { userId, isLoaded } = useAuth();
  const dispatch = useAppDispatch();
  const { status, error, userData } = useAppSelector(state => state.user);
  const [retryCount, setRetryCount] = useState(0);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Only fetch user data if Clerk is loaded and we have a user ID
    if (isLoaded && userId) {
      console.log('ReduxInitializer: User is authenticated, fetching user data');
      
      // Set loading state
      dispatch(setLoading(true));
      
      // Fetch the user's data from our database based on their Clerk ID
      dispatch(fetchUserData(userId))
        .unwrap()
        .then(data => {
          console.log('ReduxInitializer: User data fetched successfully', {
            id: data._id,
            role: data.role,
            fallback: data._fallback
          });
          setHasError(false);
        })
        .catch(error => {
          console.error('ReduxInitializer: Error fetching user data:', error);
          setHasError(true);
          
          // If we've retried less than 3 times, try again after a delay
          if (retryCount < 2) {
            const timeout = setTimeout(() => {
              setRetryCount(prev => prev + 1);
              console.log(`ReduxInitializer: Retrying fetch (${retryCount + 1}/3)`);
              dispatch(fetchUserData(userId));
            }, 2000); // Wait 2 seconds before retrying
            
            return () => clearTimeout(timeout);
          } else if (retryCount === 2) {
            // On the last retry failure, use fallback data
            console.warn('ReduxInitializer: All retries failed, using fallback data');
            dispatch(setFallbackUserData(userId));
            setRetryCount(prev => prev + 1);
          }
        });
    } else if (isLoaded && !userId) {
      // If user is not logged in, set loading to false
      console.log('ReduxInitializer: User is not authenticated');
      dispatch(setLoading(false));
    }
  }, [isLoaded, userId, dispatch, retryCount]);

  // Log errors for debugging
  useEffect(() => {
    if (error) {
      console.error('ReduxInitializer: Redux user data error:', error);
    }
  }, [error]);

  // Log when user data changes
  useEffect(() => {
    if (userData) {
      console.log('ReduxInitializer: User data updated in Redux', {
        id: userData._id,
        role: userData.role,
        fallback: userData._fallback || userData._local
      });
    }
  }, [userData]);

  return null; // This component doesn't render anything
} 