'use client';

/**
 * Utility function to detect if the site is running in an Android WebView
 * 
 * This checks for common WebView user agent patterns and the presence of
 * Android-specific properties that indicate a WebView environment
 */
export const isAndroidWebView = () => {
  if (typeof window === 'undefined') return false;
  
  // First check for debug mode flag in localStorage for local testing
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