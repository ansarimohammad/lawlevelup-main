'use client';

import { useIsAndroidApp } from '@/lib/deviceDetect';
import MobileAppHero from './MobileAppHero';
import { useEffect, useState } from 'react';

/**
 * Wrapper component that conditionally renders either a mobile app optimized
 * hero section or the standard web hero section based on whether the user
 * is viewing the site in the Android WebView
 */
export default function MobileAppHomeWrapper({ webContent }) {
  const [mounted, setMounted] = useState(false);
  const isAndroidApp = useIsAndroidApp();
  
  // Avoid hydration mismatch errors by only rendering app-specific UI after mounting
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) {
    // Return the web content during server-side rendering and initial hydration
    return webContent;
  }
  
  // If in app mode, show the app-specific hero section
  if (isAndroidApp) {
    return <MobileAppHero />;
  }
  
  // Otherwise return the standard web hero section
  return webContent;
} 