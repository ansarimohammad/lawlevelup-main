'use client';

import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { useEffect } from 'react';

export default function MyEnrollmentsLayout({ children }) {
  useEffect(() => {
    // Force light mode
    document.documentElement.classList.add('light-mode');
    document.documentElement.style.setProperty('--background', '#ffffff');
    document.documentElement.style.setProperty('--foreground', '#171717');
    
    // Add light mode to body
    document.body.style.backgroundColor = '#ffffff';
    document.body.style.color = '#171717';
    document.body.classList.add('light-theme');
    
    // Remove dark mode classes if present
    document.documentElement.classList.remove('dark');
    document.body.classList.remove('dark');
    
    // Cleanup function
    return () => {
      document.documentElement.classList.remove('light-mode');
      document.body.classList.remove('light-theme');
      // Don't restore dark mode on unmount to avoid flashing
    };
  }, []);
  
  return (
    <div className="light-mode bg-white text-gray-900">
        <Navbar />
      {children}
      <Footer />
    </div>
    
  );
} 