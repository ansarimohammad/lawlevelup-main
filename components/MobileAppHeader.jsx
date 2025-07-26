'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';

export default function MobileAppHeader() {
  const pathname = usePathname();
  
  // Determine page title based on current pathname
  const getPageTitle = () => {
    if (pathname === '/') return 'Home';
    if (pathname === '/courses') return 'Courses';
    if (pathname === '/my-enrollments') return 'My Learning';
    if (pathname === '/profile') return 'Profile';
    if (pathname === '/contact') return 'Contact Us';
    if (pathname.startsWith('/educator')) return 'Educator Portal';
    if (pathname.startsWith('/auth')) return 'Authentication';
    
    // For courses with id
    if (pathname.match(/\/courses\/[^/]+$/)) return 'Course Details';
    if (pathname.match(/\/courses\/[^/]+\/learn$/)) return 'Course Content';
    
    return 'LawLevelUp';
  };
  
  return (
    <div className="mobile-app-header">
      <div className="flex items-center">
        <img src="/assets/logos/logo.png" alt="LawLevelUp Logo" className="w-auto h-6 mr-2" />
        <h1 className="mobile-app-header-title">{getPageTitle()}</h1>
      </div>
      
      <div className="flex items-center">
        {/* Optional: Add notification icon or other app icons here */}
        <UserButton afterSignOutUrl="/" />
      </div>
    </div>
  );
} 