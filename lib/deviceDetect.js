'use client';

/**
 * Utility function to detect if the site is running in an Android WebView
 * or if debug app mode is enabled in development
 */
export const isAndroidWebView = () => {
  if (typeof window === 'undefined') return false;
  
  // Check for debug mode flag in localStorage for local testing
  if (localStorage.getItem('debugAppMode') === 'true') return true;
  
  const userAgent = window.navigator.userAgent.toLowerCase();
  
  // Check for WebView specific indicators in user agent
  const isWebView = 
    userAgent.includes('wv') || 
    userAgent.includes('; wv)') ||
    (userAgent.includes('android') && !userAgent.includes('chrome/'));
  
  // Additional check for custom flag that could be set by your Android app
  const hasCustomFlag = window.lawlevelupApp === true;
  
  return isWebView || hasCustomFlag;
};

/**
 * Hook to use the WebView detection in components
 */
export const useIsAndroidApp = () => {
  if (typeof window === 'undefined') return false;
  
  // We can add additional detection logic here in the future
  return isAndroidWebView();
}; 