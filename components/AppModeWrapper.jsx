'use client';

import { useState, useEffect } from 'react';
import { useIsAndroidApp } from '@/lib/deviceDetect';
import MobileAppNavBar from './MobileAppNavBar';
// Import removed: import MobileAppHeader from './MobileAppHeader';
import { usePathname } from 'next/navigation';

export default function AppModeWrapper({ children }) {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const isAndroidApp = useIsAndroidApp();
  
  // Avoid hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
    
    // Add fix class for Android WebView
    if (typeof window !== 'undefined') {
      const isRealAndroidWebView = 
        navigator.userAgent.toLowerCase().includes('wv') ||
        navigator.userAgent.toLowerCase().includes('; wv)') ||
        window.navigator.userAgent.includes('Android');
      
      if (isRealAndroidWebView) {
        document.documentElement.classList.add('android-webview-fix');
      }
    }
  }, []);
  
  if (!mounted) {
    return <>{children}</>; // Default rendering until client-side detection is available
  }
  
  // Add more paths here that shouldn't show app navigation (like auth pages)
  const hideNavInAppMode = pathname.startsWith('/auth/');
  
  // If detected as Android app, apply app styling
  if (isAndroidApp) {
    return (
      <div className="mobile-app-mode">
        {/* MobileAppHeader removed */}
        <main className="mobile-app-content mobile-app-page-transition mobile-app-page">
          {children}
        </main>
        {!hideNavInAppMode && <MobileAppNavBar />}
      </div>
    );
  }
  
  // Otherwise, render normally with a toggle button in development environment
  return <>{children}</>;
} 