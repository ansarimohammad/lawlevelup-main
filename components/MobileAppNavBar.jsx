'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useAppSelector } from '@/redux/hooks';

export default function MobileAppNavBar() {
  const pathname = usePathname();
  const { isSignedIn } = useUser();
  const { userData } = useAppSelector(state => state.user);
  
  const isActive = (path) => {
    return pathname === path;
  };

  const hasEducatorAccess = userData?.role === 'educator' || userData?.role === 'admin';

  return (
    <nav className="mobile-app-nav flex justify-center aling-center">
      <Link href="/" className={`mobile-app-nav-item ${isActive('/') ? 'active' : ''}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="mobile-app-nav-icon h-7 w-7" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <span className="text-[10px] mt-1 font-medium">Home</span>
      </Link>
      
      <Link href="/courses" className={`mobile-app-nav-item ${isActive('/courses') ? 'active' : ''}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="mobile-app-nav-icon h-7 w-7" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        <span className="text-[10px] mt-1 font-medium">Courses</span>
      </Link>
      
      {isSignedIn && (
        <Link href="/my-enrollments" className={`mobile-app-nav-item ${isActive('/my-enrollments') ? 'active' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" className="mobile-app-nav-icon h-7 w-7" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
          </svg>
          <span className="text-[10px] mt-1 font-medium">Learning</span>
        </Link>
      )}
      
      <Link href="/contact" className={`mobile-app-nav-item ${isActive('/contact') ? 'active' : ''}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="mobile-app-nav-icon h-7 w-7" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        <span className="text-[10px] mt-1 font-medium">Help</span>
      </Link>
      
      {hasEducatorAccess && (
        <Link href="/educator/dashboard" className={`mobile-app-nav-item ${pathname.startsWith('/educator') ? 'active' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" className="mobile-app-nav-icon h-7 w-7" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="text-[10px] mt-1 font-medium">Teach</span>
        </Link>
      )}
      
      <Link href={isSignedIn ? "/profile" : "/auth/sign-in"} className={`mobile-app-nav-item ${
        (isSignedIn ? isActive('/profile') : isActive('/auth/sign-in')) ? 'active' : ''
      }`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="mobile-app-nav-icon h-7 w-7" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span className="text-[10px] mt-1 font-medium">{isSignedIn ? "Profile" : "Login"}</span>
      </Link>
    </nav>
  );
} 