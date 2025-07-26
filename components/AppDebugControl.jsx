'use client';

import { useState, useEffect } from 'react';

/**
 * Debug control component that allows toggling app mode during development
 * This will be added to the layout only in development mode
 */
export default function AppDebugControl() {
  const [isAppMode, setIsAppMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  // Avoid hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
    
    // Check localStorage for debug mode flag
    const storedAppMode = localStorage.getItem('debugAppMode') === 'true';
    setIsAppMode(storedAppMode);
  }, []);
  
  const toggleAppMode = () => {
    const newMode = !isAppMode;
    localStorage.setItem('debugAppMode', newMode.toString());
    setIsAppMode(newMode);
    // Reload the page to apply the changes
    window.location.reload();
  };
  
  if (!mounted) return null;
  
  return (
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
      {isAppMode ? 'Exit App Mode' : 'Test App Mode'}
    </button>
  );
} 