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
    
    // Detect if device has a notch
    function detectNotch() {
      // Method 1: Check for env(safe-area-inset-top) support
      const safeAreaInsetTop = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top') || '0');
      
      // Method 2: Check for specific device models known to have notches
      const userAgent = navigator.userAgent.toLowerCase();
      const notchedDevicePatterns = [
        'iphone x', 'iphone 11', 'iphone 12', 'iphone 13', 'iphone 14', 'iphone 15',  // iPhones with notches
        'pixel 3', 'pixel 4', 'pixel 5', 'pixel 6', 'pixel 7', // Google Pixels with notches
        'oneplus 6', 'oneplus 7', 'oneplus 8', 'oneplus 9',  // OnePlus with notches
        'mi 8', 'mi 9', 'mi 10', 'mi 11',  // Xiaomi with notches
      ];
      
      const hasNotchedDevice = notchedDevicePatterns.some(pattern => userAgent.includes(pattern));
      
      // Method 3: Check for devices with aspect ratio > 2 (most notched devices)
      const aspectRatio = window.screen.height / window.screen.width;
      const hasLongScreen = aspectRatio > 2 || aspectRatio < 0.5;
      
      // Return true if any detection method indicates a notch
      return safeAreaInsetTop > 0 || hasNotchedDevice || hasLongScreen;
    }
    
    // Apply notch class if detected
    if (detectNotch()) {
      document.documentElement.classList.add('has-notch');
    } else {
      document.documentElement.classList.add('no-notch');
    }
    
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
    
    // Fix notch padding issues by directly applying inline styles
    function fixNotchPadding() {
      // Only apply padding if device has a notch
      if (document.documentElement.classList.contains('has-notch')) {
        // Apply to the direct mobile app mode container
        const mobileAppMode = document.querySelector('.mobile-app-mode');
        if (mobileAppMode) {
          mobileAppMode.style.paddingTop = '20px';
        }
        
        // Apply to the main content area
        const mobileAppPage = document.querySelector('.mobile-app-page');
        if (mobileAppPage) {
          mobileAppPage.style.paddingTop = '20px';
        }
        
        // Apply to the hero container if exists
        const mobileAppHero = document.querySelector('.mobile-app-hero');
        if (mobileAppHero) {
          mobileAppHero.style.paddingTop = '20px';
        }
        
        // Apply to greeting section
        const greetingSection = document.querySelector('.mobile-app-mode .pt-6');
        if (greetingSection) {
          greetingSection.classList.remove('pt-6');
          greetingSection.classList.add('pt-2');
        }
      } else {
        // For devices without notches, use minimal padding
        const mobileAppMode = document.querySelector('.mobile-app-mode');
        if (mobileAppMode) {
          mobileAppMode.style.paddingTop = '5px';
        }
        
        const mobileAppPage = document.querySelector('.mobile-app-page');
        if (mobileAppPage) {
          mobileAppPage.style.paddingTop = '5px';
        }
        
        const mobileAppHero = document.querySelector('.mobile-app-hero');
        if (mobileAppHero) {
          mobileAppHero.style.paddingTop = '5px';
        }
      }
    }
    
    // Add CSS variable for safe area inset detection
    const style = document.createElement('style');
    style.textContent = `
      :root {
        --safe-area-inset-top: env(safe-area-inset-top, 0px);
      }
    `;
    document.head.appendChild(style);
    
    // Run immediately
    fixSvgSizes();
    fixNotchPadding();
    
    // Also run after DOM changes using MutationObserver
    const observer = new MutationObserver(function(mutations) {
      fixSvgSizes();
      fixNotchPadding();
    });
    
    // Start observing the document for DOM changes
    observer.observe(document.body, { 
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style']
    });
    
    // Also run periodically just to be safe
    setInterval(() => {
      fixSvgSizes();
      fixNotchPadding();
    }, 2000);
  }
})(); 