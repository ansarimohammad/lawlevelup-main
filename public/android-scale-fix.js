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
    
    // Create debug output element if in development
    let debugOutput;
    if (localStorage.getItem('debugNotchDetection') === 'true') {
      debugOutput = document.createElement('div');
      debugOutput.style.position = 'fixed';
      debugOutput.style.top = '50px';
      debugOutput.style.left = '10px';
      debugOutput.style.backgroundColor = 'rgba(0,0,0,0.7)';
      debugOutput.style.color = 'white';
      debugOutput.style.padding = '10px';
      debugOutput.style.borderRadius = '5px';
      debugOutput.style.zIndex = '9999';
      debugOutput.style.fontSize = '10px';
      debugOutput.style.maxWidth = '300px';
      debugOutput.style.maxHeight = '200px';
      debugOutput.style.overflow = 'auto';
      document.body.appendChild(debugOutput);
    }
    
    function logDebug(message) {
      if (debugOutput) {
        const line = document.createElement('div');
        line.textContent = message;
        debugOutput.appendChild(line);
        console.log('[Notch Debug]', message);
      }
    }
    
    // Detect if device has a notch
    function detectNotch() {
      let reasons = [];
      let hasNotch = false;
      
      // Method 1: Check for env(safe-area-inset-top) support
      try {
        // Force the browser to compute the value by adding it as a style and reading it back
        const testEl = document.createElement('div');
        testEl.style.paddingTop = 'env(safe-area-inset-top, 0px)';
        testEl.style.display = 'none';
        document.body.appendChild(testEl);
        const computedStyle = window.getComputedStyle(testEl);
        const safeAreaInsetTopRaw = computedStyle.paddingTop;
        document.body.removeChild(testEl);
        
        const safeAreaInsetTop = parseInt(safeAreaInsetTopRaw, 10);
        if (safeAreaInsetTop > 0) {
          reasons.push(`Safe area inset top: ${safeAreaInsetTopRaw}`);
          hasNotch = true;
        }
        logDebug(`Safe area inset top: ${safeAreaInsetTopRaw}`);
      } catch (e) {
        logDebug(`Error checking safe area: ${e.message}`);
      }
      
      // Method 2: Check for specific device models known to have notches
      const userAgent = navigator.userAgent.toLowerCase();
      logDebug(`User Agent: ${userAgent}`);
      
      const notchedDevicePatterns = [
        'iphone', 'ipad',  // All modern iOS devices
        'pixel', 
        'samsung', 'galaxy', 
        'oneplus',
        'mi', 'xiaomi', 'redmi',
        'huawei', 'honor',
        'oppo', 'vivo', 'realme',
        'nokia', 'motorola',
        'android'  // Most Android devices now have notches, so default to assuming a notch
      ];
      
      for (const pattern of notchedDevicePatterns) {
        if (userAgent.includes(pattern)) {
          reasons.push(`Matched device pattern: ${pattern}`);
          hasNotch = true;
          break;
        }
      }
      
      // Method 3: Check for devices with aspect ratio > 2 (most notched devices)
      try {
        const aspectRatio = window.screen.height / window.screen.width;
        logDebug(`Aspect ratio: ${aspectRatio.toFixed(2)} (${window.screen.height}x${window.screen.width})`);
        
        if (aspectRatio > 1.8 || aspectRatio < 0.55) {
          reasons.push(`Tall screen aspect ratio: ${aspectRatio.toFixed(2)}`);
          hasNotch = true;
        }
      } catch (e) {
        logDebug(`Error checking aspect ratio: ${e.message}`);
      }
      
      // Method 4: Check for OS version
      try {
        // Android 9+ and iOS 11+ typically have notch support
        if (userAgent.includes('android')) {
          const match = userAgent.match(/android\s([0-9.]+)/i);
          if (match && parseFloat(match[1]) >= 9) {
            reasons.push(`Android version ${match[1]} (9+ typically has notch)`);
            hasNotch = true;
          }
        } else if (userAgent.includes('iphone') || userAgent.includes('ipad')) {
          const match = userAgent.match(/os\s([0-9_]+)/i);
          if (match && parseFloat(match[1].replace('_', '.')) >= 11) {
            reasons.push(`iOS version ${match[1]} (11+ typically has notch)`);
            hasNotch = true;
          }
        }
      } catch (e) {
        logDebug(`Error checking OS version: ${e.message}`);
      }
      
      // Default to assuming there is a notch for Android WebView
      // This is safer as it ensures content isn't hidden behind a notch
      if (!hasNotch && (isAndroidWebView || window.lawlevelupApp === true)) {
        reasons.push('Default assumption for Android WebView');
        hasNotch = true;
      }
      
      logDebug(`Notch detected: ${hasNotch} - Reasons: ${reasons.join(', ') || 'None'}`);
      
      // Force notch mode with debug flag
      if (localStorage.getItem('forceNotch') === 'true') {
        logDebug('Forced notch mode via debug setting');
        hasNotch = true;
      }
      
      return hasNotch;
    }
    
    // Apply notch class if detected
    if (detectNotch()) {
      document.documentElement.classList.add('has-notch');
      logDebug('Added has-notch class');
    } else {
      document.documentElement.classList.add('no-notch');
      logDebug('Added no-notch class');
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
    
    // Fix Clerk UserButton styling
    function fixUserButtonStyles() {
      // Find Clerk UserButton elements
      const userButtons = document.querySelectorAll('.cl-userButtonAvatarBox');
      userButtons.forEach(button => {
        // Fix the size and alignment
        if (button.classList.contains('w-32')) {
          button.style.width = '8rem';
          button.style.height = '8rem';
          button.style.display = 'flex';
          button.style.alignItems = 'center';
          button.style.justifyContent = 'center';
          
          // Fix the image inside
          const img = button.querySelector('img');
          if (img) {
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.minWidth = '100%';
            img.style.minHeight = '100%';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '50%';
            img.style.border = '4px solid #dbeafe';
          }
        }
      });
    }
    
    // Add CSS variable for safe area inset detection
    const style = document.createElement('style');
    style.textContent = `
      :root {
        --safe-area-inset-top: env(safe-area-inset-top, 0px);
      }
      
      /* Add debug toggle button if enabled */
      .debug-notch-button {
        position: fixed;
        bottom: 100px;
        right: 10px;
        background: rgba(0,0,0,0.7);
        color: white;
        border: none;
        border-radius: 5px;
        padding: 5px 8px;
        font-size: 12px;
        z-index: 9999;
      }
    `;
    document.head.appendChild(style);
    
    // Add debug toggle button if in development
    if (localStorage.getItem('debugAppMode') === 'true') {
      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'debug-notch-button';
      toggleBtn.textContent = localStorage.getItem('forceNotch') === 'true' ? 'Disable Notch' : 'Enable Notch';
      
      toggleBtn.addEventListener('click', function() {
        const currentState = localStorage.getItem('forceNotch') === 'true';
        localStorage.setItem('forceNotch', (!currentState).toString());
        this.textContent = !currentState ? 'Disable Notch' : 'Enable Notch';
        window.location.reload();
      });
      
      document.body.appendChild(toggleBtn);
      
      // Also add debug notch detection toggle
      const debugToggleBtn = document.createElement('button');
      debugToggleBtn.className = 'debug-notch-button';
      debugToggleBtn.style.bottom = '130px';
      debugToggleBtn.textContent = localStorage.getItem('debugNotchDetection') === 'true' ? 'Hide Notch Debug' : 'Show Notch Debug';
      
      debugToggleBtn.addEventListener('click', function() {
        const currentState = localStorage.getItem('debugNotchDetection') === 'true';
        localStorage.setItem('debugNotchDetection', (!currentState).toString());
        this.textContent = !currentState ? 'Hide Notch Debug' : 'Show Notch Debug';
        window.location.reload();
      });
      
      document.body.appendChild(debugToggleBtn);
    }
    
    // Run immediately
    fixSvgSizes();
    fixNotchPadding();
    fixUserButtonStyles(); // Run the new function immediately
    
    // Also run after DOM changes using MutationObserver
    const observer = new MutationObserver(function(mutations) {
      fixSvgSizes();
      fixNotchPadding();
      fixUserButtonStyles(); // Update the function in the observer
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
      fixUserButtonStyles(); // Update the function in the interval
    }, 2000);
  }
})(); 