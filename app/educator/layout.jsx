'use client';

import { useState, useEffect } from 'react';
import { useAuth, UserButton } from '@clerk/nextjs';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function EducatorLayout({ children }) {
  const { isLoaded, userId, sessionId, getToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  
  // Check if the current path matches the link
  const isActive = (path) => {
    return pathname.startsWith(path);
  };
  
  // Check authentication and role
  useEffect(() => {
    const checkUserAccess = async () => {
      if (isLoaded) {
        if (!userId) {
          router.push('/auth/signin?redirect_url=/educator');
          return;
        }

        // Verify educator role server-side
        try {
          const token = await getToken();
          const response = await fetch('/api/auth/check-role', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          const data = await response.json();
          
          if (!response.ok) {
            console.error('Role verification failed:', data);
            router.push('/access-denied');
            return;
          }
          
          // Ensure the user is an educator or admin
          if (data.role !== 'educator' && data.role !== 'admin') {
            console.warn('Non-educator attempted to access educator dashboard:', data.role);
            router.push('/access-denied');
            return;
          }
          
          // Skip verification check for now
          // (Verification page has been removed)
          
          setIsLoading(false);
        } catch (error) {
          console.error('Error verifying role:', error);
          router.push('/access-denied');
        }
      }
    };
    
    checkUserAccess();
  }, [isLoaded, userId, router, getToken]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className={`bg-blue-900 text-white fixed inset-y-0 z-50 lg:static transition-all duration-300 transform ${
        isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-0 lg:w-20'
      }`}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-blue-800">
          <Link href="/educator" className={`flex items-center space-x-3 ${isActive('/educator') && pathname === '/educator' ? 'text-yellow-400' : 'text-white'}`}>
            {isSidebarOpen ? (
              <>
                <span className="text-lg font-bold">LawLevelUp Educator</span>
              </>
            ) : (
              <Image 
                src="/assets/logos/lawlevelup_logo_dark.png" 
                alt="LawLevelUp" 
                width={32} 
                height={32} 
                className="rounded-md mx-auto"
              />
            )}
          </Link>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-white lg:hidden"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <nav className="mt-6 px-4">
          <ul className="space-y-2">
            <li>
              <Link 
                href="/educator/dashboard" 
                className={`flex items-center space-x-3 p-3 rounded-md transition-colors ${
                  isActive('/educator/dashboard') 
                    ? 'bg-blue-800 text-white' 
                    : 'hover:bg-blue-800 text-white'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                {isSidebarOpen && <span>Dashboard</span>}
              </Link>
            </li>
            <li>
              <Link 
                href="/educator/my-courses" 
                className={`flex items-center space-x-3 p-3 rounded-md transition-colors ${
                  isActive('/educator/my-courses') 
                    ? 'bg-blue-800 text-white' 
                    : 'hover:bg-blue-800 text-white'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                {isSidebarOpen && <span>My Courses</span>}
              </Link>
            </li>
            <li>
              <Link 
                href="/educator/add-course" 
                className={`flex items-center space-x-3 p-3 rounded-md transition-colors ${
                  isActive('/educator/add-course') 
                    ? 'bg-blue-800 text-white' 
                    : 'hover:bg-blue-800 text-white'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                {isSidebarOpen && <span>Add Course</span>}
              </Link>
            </li>
            <li>
              <Link 
                href="/educator/students-enrolled" 
                className={`flex items-center space-x-3 p-3 rounded-md transition-colors ${
                  isActive('/educator/students-enrolled') 
                    ? 'bg-blue-800 text-white' 
                    : 'hover:bg-blue-800 text-white'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                {isSidebarOpen && <span>Students Enrolled</span>}
              </Link>
            </li>
            <li>
              <Link 
                href="/educator/settings" 
                className={`flex items-center space-x-3 p-3 rounded-md transition-colors ${
                  isActive('/educator/settings') 
                    ? 'bg-blue-800 text-white' 
                    : 'hover:bg-blue-800 text-white'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {isSidebarOpen && <span>Settings</span>}
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top navbar */}
        <header className="bg-white shadow-sm h-16 flex items-center">
          <div className="container mx-auto px-4 lg:px-8 flex justify-between items-center">
            {/* Mobile menu button */}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden text-gray-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <div className="flex-1 ml-4 lg:ml-0"></div>
            
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-gray-600 hover:text-blue-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </Link>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </header>
        
        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          {children}
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-4">
          <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} LawLevelUp. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  );
} 