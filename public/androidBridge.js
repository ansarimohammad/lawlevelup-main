/**
 * This file is meant to be loaded by the Android WebView to provide
 * additional detection capabilities and bridge functionality
 */

(function() {
  // Set a flag that can be checked by the app to know it's in a WebView
  window.lawlevelupApp = true;
  
  // Set up any methods that can be called from Android WebView
  window.AndroidBridge = {
    // Method to receive user data from the Android app
    setUserData: function(userData) {
      try {
        const parsedData = typeof userData === 'string' ? JSON.parse(userData) : userData;
        window.androidUserData = parsedData;
        
        // Dispatch an event that the app can listen to
        const event = new CustomEvent('androidUserDataReceived', { detail: parsedData });
        window.dispatchEvent(event);
        
        return true;
      } catch (error) {
        console.error('Error processing user data from Android', error);
        return false;
      }
    },
    
    // Method to navigate to a specific page
    navigateTo: function(path) {
      try {
        // If using Next.js router, we need to check if it's available
        if (window.nextRouter) {
          window.nextRouter.push(path);
        } else {
          window.location.href = path;
        }
        return true;
      } catch (error) {
        console.error('Error navigating to', path, error);
        return false;
      }
    },
    
    // Method for the app to call when ready
    appReady: function() {
      // Dispatch an event that can be used by the web app to know the Android app is ready
      const event = new CustomEvent('androidAppReady');
      window.dispatchEvent(event);
      
      // Add mobile app specific class to body for CSS targeting
      document.documentElement.classList.add('android-app-view');
      
      return true;
    }
  };
  
  // Signal to the Android app that the bridge is ready
  if (window.AndroidBridgeInterface) {
    // If Android has injected its interface, notify it
    window.AndroidBridgeInterface.bridgeReady();
  }
})(); 