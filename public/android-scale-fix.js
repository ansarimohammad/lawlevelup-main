/**
 * This script helps fix icon scaling issues in Android WebView
 * It sets explicit sizes on SVG elements to ensure they render properly
 */
(function() {
  // Check if we're in Android WebView
  const isAndroidWebView = 
    navigator.userAgent.toLowerCase().includes('wv') || 
    navigator.userAgent.toLowerCase().includes('; wv)') ||
    (navigator.userAgent.toLowerCase().includes('android') && 
     !navigator.userAgent.toLowerCase().includes('chrome/'));

  if (isAndroidWebView || window.lawlevelupApp === true) {
    // Add class to html element for CSS fixes
    document.documentElement.classList.add('android-webview-fix');
    
    // Fix SVG sizes
    function fixSvgSizes() {
      // Target all SVG elements in the navigation
      const navIcons = document.querySelectorAll('.mobile-app-nav-icon');
      navIcons.forEach(icon => {
        if (icon.tagName.toLowerCase() === 'svg') {
          icon.setAttribute('width', '32');
          icon.setAttribute('height', '32');
          icon.style.minWidth = '32px';
          icon.style.minHeight = '32px';
          icon.style.width = '32px';
          icon.style.height = '32px';
        }
      });
      
      // Target other common SVG sizes
      document.querySelectorAll('svg.h-6, svg.w-6').forEach(icon => {
        icon.setAttribute('width', '28');
        icon.setAttribute('height', '28');
        icon.style.minWidth = '28px';
        icon.style.minHeight = '28px';
      });
      
      document.querySelectorAll('svg.h-7, svg.w-7').forEach(icon => {
        icon.setAttribute('width', '32');
        icon.setAttribute('height', '32');
        icon.style.minWidth = '32px';
        icon.style.minHeight = '32px';
      });
      
      document.querySelectorAll('svg.h-8, svg.w-8').forEach(icon => {
        icon.setAttribute('width', '40');
        icon.setAttribute('height', '40');
        icon.style.minWidth = '40px';
        icon.style.minHeight = '40px';
      });
    }
    
    // Run immediately
    fixSvgSizes();
    
    // Also run after DOM changes using MutationObserver
    const observer = new MutationObserver(function(mutations) {
      fixSvgSizes();
    });
    
    // Start observing the document for DOM changes
    observer.observe(document.body, { 
      childList: true,
      subtree: true 
    });
    
    // Also run periodically just to be safe
    setInterval(fixSvgSizes, 2000);
  }
})(); 