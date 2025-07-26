'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs';
import { useAppSelector } from '@/redux/hooks';
import { ROLES } from '@/lib/auth-client';
import { motion } from 'framer-motion';
import { useIsAndroidApp } from '@/lib/deviceDetect';

// Define admin panel URLs based on environment
const ADMIN_PANEL_URL = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:3001' 
  : 'https://admin.lawlevelup.online';

export default function Navbar() {
  const { isSignedIn, isLoaded } = useUser();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { userData, loading } = useAppSelector(state => state.user);
  const [userRole, setUserRole] = useState(null);
  const isAndroidApp = useIsAndroidApp();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  useEffect(() => {
    if (userData && userData.role) {
      setUserRole(userData.role);
    }
  }, [userData]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const isActive = (path) => {
    return pathname === path;
  };

  const hasEducatorAccess = userRole === ROLES.EDUCATOR || userRole === ROLES.ADMIN;
  const hasAdminAccess = userRole === ROLES.ADMIN;
  
  // Don't render the navbar in Android app mode
  if (mounted && isAndroidApp) {
    return null;
  }

  return (
    <>
      <nav className="relative w-full bg-white shadow-md desktop-only">
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-yellow-100 text-black p-1 text-xs">
            Role: {userData?.role || 'loading...'} | 
            Loading: {loading ? 'true' : 'false'} | 
            Educator: {hasEducatorAccess ? 'true' : 'false'} |
            Admin: {hasAdminAccess ? 'true' : 'false'}
          </div>
        )}
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <img src="/assets/logos/logo.png" alt="LawLevelUp Logo" className="w-auto h-8" />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {[
                { href: '/', label: 'Home' },
                { href: '/courses', label: 'Courses' },
                { href: '/contact', label: 'Contact' },
                ...(hasEducatorAccess ? [{ href: '/educator/dashboard', label: 'Educator Dashboard' }] : []),
                ...(hasAdminAccess ? [{ href: ADMIN_PANEL_URL, label: 'Admin Panel', external: true }] : [])
              ].map(({ href, label, external }) => (
                external ? (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer" 
                    className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors duration-200 flex items-center"
                  >
                    {label}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                ) : (
                  <Link
                    key={href}
                    href={href}
                    className={`text-sm font-medium transition-colors duration-200 ${
                      isActive(href)
                        ? 'text-blue-600'
                        : 'text-gray-600 hover:text-blue-600'
                    }`}
                  >
                    {label}
                  </Link>
                )
              ))}
            </div>

            {/* Auth Buttons - Desktop */}
            <div className="hidden md:flex items-center space-x-4">
              {isLoaded && isSignedIn ? (
                <div className="flex items-center space-x-4">
                  <Link
                    href="/my-enrollments"
                    className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors duration-200 ${
                      isActive('/my-enrollments')
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    My Enrollments
                  </Link>
                  <UserButton afterSignOutUrl="/" />
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <SignInButton mode="modal">
                    <button className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors duration-200">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="text-sm font-medium px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200">
                      Sign Up
                    </button>
                  </SignUpButton>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={toggleMenu}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                />
              </svg>
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100">
              <div className="space-y-3">
                {[
                  { href: '/', label: 'Home' },
                  { href: '/courses', label: 'Courses' },
                  { href: '/contact', label: 'Contact' },
                  ...(hasEducatorAccess ? [{ href: '/educator/dashboard', label: 'Educator Dashboard' }] : []),
                  ...(hasAdminAccess ? [{ href: ADMIN_PANEL_URL, label: 'Admin Panel', external: true }] : [])
                ].map(({ href, label, external }) => (
                  external ? (
                    <a
                      key={href}
                      href={href}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {label}
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  ) : (
                    <Link
                      key={href}
                      href={href}
                      className={`block px-4 py-2 text-sm font-medium ${
                        isActive(href)
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {label}
                    </Link>
                  )
                ))}
                
                {isLoaded && isSignedIn ? (
                  <>
                    <Link
                      href="/my-enrollments"
                      className={`block px-4 py-2 text-sm font-medium ${
                        isActive('/my-enrollments')
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      My Enrollments
                    </Link>
                    <div className="px-4 py-2">
                      <UserButton afterSignOutUrl="/" />
                    </div>
                  </>
                ) : (
                  <div className="px-4 py-2 space-y-2">
                    <SignInButton mode="modal">
                      <button className="w-full text-sm font-medium px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors duration-200">
                        Sign In
                      </button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <button className="w-full text-sm font-medium px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200">
                        Sign Up
                      </button>
                    </SignUpButton>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>
      
    </>
  );
} 