'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function PaymentNotification() {
  const searchParams = useSearchParams();
  const [showNotification, setShowNotification] = useState(false);
  const [notificationType, setNotificationType] = useState(null);
  
  useEffect(() => {
    const success = searchParams.get('success') === 'true';
    const canceled = searchParams.get('canceled') === 'true';
    
    if (success) {
      setNotificationType('success');
      setShowNotification(true);
    } else if (canceled) {
      setNotificationType('canceled');
      setShowNotification(true);
    }
    
    // Auto-hide notification after 5 seconds
    const timer = setTimeout(() => {
      setShowNotification(false);
    }, 5000);
    
    return () => clearTimeout(timer);
  }, [searchParams]);
  
  if (!showNotification) return null;
  
  return (
    <div className={`fixed top-5 right-5 p-4 rounded-lg shadow-lg z-50 ${
      notificationType === 'success' 
        ? 'bg-green-100 border border-green-400 text-green-700' 
        : 'bg-yellow-100 border border-yellow-400 text-yellow-700'
    }`}>
      <div className="flex items-center">
        {notificationType === 'success' ? (
          <>
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">Payment successful! You are now enrolled in the course.</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">Payment canceled. You can try again when you're ready.</span>
          </>
        )}
        <button 
          onClick={() => setShowNotification(false)}
          className="ml-auto text-gray-500 hover:text-gray-700"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
} 