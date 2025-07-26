'use client';

import { useState, useEffect } from 'react';
import { useIsAndroidApp } from '@/lib/deviceDetect';
import MobileAppNavBar from './MobileAppNavBar';
import MobileAppHeader from './MobileAppHeader';
import { usePathname } from 'next/navigation';

export default function AppModeWrapper({ children }) {
  const [isAppMode, setIsAppMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const isAndroidApp = useIsAndroidApp();
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  // Avoid hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
    
    // Check localStorage for debug mode flag (only in development)
    if (isDevelopment) {
      const storedAppMode = localStorage.getItem('debugAppMode') === 'true';
      setIsAppMode(storedAppMode);
    }
  }, [isDevelopment]);
  
  const toggleAppMode = () => {
    const newMode = !isAppMode;
    localStorage.setItem('debugAppMode', newMode.toString());
    setIsAppMode(newMode);
  };
  
  if (!mounted) {
    return <>{children}</>; // Default rendering until client-side detection is available
  }
  
  // Add more paths here that shouldn't show app navigation (like auth pages)
  const hideNavInAppMode = pathname.startsWith('/auth/');
  
  // Use debug mode in development, or actual detection in production
  const showAppUI = isDevelopment ? isAppMode : isAndroidApp;
  
  // If in app mode, apply app styling
  if (showAppUI) {
    return (
      <div className="mobile-app-mode">
        <MobileAppHeader />
        <main className="mobile-app-content mobile-app-page-transition">
          {children}
        </main>
        {!hideNavInAppMode && <MobileAppNavBar />}
        
        {/* Debug toggle button - only in development */}
        {isDevelopment && (
          <button
            onClick={toggleAppMode}
            style={{
              position: 'fixed',
              bottom: '80px',
              right: '10px',
              zIndex: 9999,
              background: 'rgba(0,0,0,0.7)',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          >
            Exit App Mode
          </button>
        )}
      </div>
    );
  }
  
  // Otherwise, render normally with a toggle button in dev environment
  return (
    <>
      {children}
      {/* Only show the test button in development environment */}
      {isDevelopment && (
        <button
          onClick={toggleAppMode}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '10px',
            zIndex: 9999,
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '12px'
          }}
        >
          Test App Mode
        </button>
      )}
    </>
  );
} 