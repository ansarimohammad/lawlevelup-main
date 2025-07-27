'use client';

import { useState, useEffect } from 'react';
import { UserButton, useUser, useClerk } from '@clerk/nextjs';
import { useAppSelector } from '@/redux/hooks';
import Link from 'next/link';
import { useIsAndroidApp } from '@/lib/deviceDetect';

export default function MobileAppProfile() {
  const { isSignedIn, user } = useUser();
  const { userData } = useAppSelector(state => state.user);
  const { signOut } = useClerk();
  const [mounted, setMounted] = useState(false);
  const isAndroidApp = useIsAndroidApp();
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Only render if we're in the Android app
  if (!mounted || !isAndroidApp) {
    return null;
  }
  
  if (!isSignedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Sign in to view your profile</h2>
          <p className="text-gray-600">Access your account, courses, and settings</p>
        </div>
        <Link 
          href="/auth/sign-in" 
          className="bg-blue-600 text-white font-medium rounded-lg px-6 py-3 shadow-md hover:bg-blue-700 transition duration-200"
        >
          Sign In
        </Link>
      </div>
    );
  }
  
  return (
    <div className="p-4 pb-24">
      {/* Profile Header */}
      <div className="flex flex-col items-center mt-4 mb-8">
        <div className="mb-6 w-32 h-32 flex items-center justify-center">
          <UserButton 
            appearance={{
              elements: {
                // Make avatar much larger and ensure it fills the container
                userButtonAvatarBox: "w-32 h-32 !flex !items-center !justify-center",
                userButtonAvatarImage: "!w-32 !h-32 !rounded-full !border-4 !border-blue-100",
                // Override any default styling that might affect size
                userButton: "!w-32 !h-32",
              }
            }}
            // Remove the default click handling so we don't navigate away
            showName={false}
            afterSignOutUrl="/"
          />
        </div>
        <h1 className="text-3xl font-bold text-center">{user.fullName || user.firstName || 'User'}</h1>
        <p className="text-gray-500 text-base text-center mt-1">{user.primaryEmailAddress?.emailAddress}</p>
        
        {userData && (
          <div className="mt-3">
            {userData.role === 'admin' ? (
              <span className="bg-red-100 text-red-800 px-4 py-1.5 rounded-full text-sm font-medium">Admin</span>
            ) : userData.role === 'educator' ? (
              <span className="bg-blue-100 text-blue-800 px-4 py-1.5 rounded-full text-sm font-medium">Educator</span>
            ) : (
              <span className="bg-green-100 text-green-800 px-4 py-1.5 rounded-full text-sm font-medium">Student</span>
            )}
          </div>
        )}
      </div>
      
      {/* Profile Actions */}
      <div className="grid grid-cols-1 gap-4 mb-8">
        <Link href="/my-enrollments" className="flex items-center p-4 bg-white rounded-lg shadow hover:shadow-md">
          <div className="bg-blue-100 p-3 rounded-full mr-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <div>
            <h3 className="font-medium text-lg text-gray-800">My Courses</h3>
            <p className="text-sm text-gray-500">Access your enrolled courses</p>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400 ml-auto" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
        
        <Link href="/profile" className="flex items-center p-4 bg-white rounded-lg shadow hover:shadow-md">
          <div className="bg-green-100 p-3 rounded-full mr-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h3 className="font-medium text-lg text-gray-800">Account Settings</h3>
            <p className="text-sm text-gray-500">Manage your account details</p>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400 ml-auto" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
        
        <Link href="/contact" className="flex items-center p-4 bg-white rounded-lg shadow hover:shadow-md">
          <div className="bg-purple-100 p-3 rounded-full mr-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-600" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <div>
            <h3 className="font-medium text-lg text-gray-800">Help & Support</h3>
            <p className="text-sm text-gray-500">Contact us for assistance</p>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400 ml-auto" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
        
        {userData?.role === 'educator' && (
          <Link href="/educator/dashboard" className="flex items-center p-4 bg-white rounded-lg shadow hover:shadow-md">
            <div className="bg-blue-100 p-3 rounded-full mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium text-lg text-gray-800">Educator Dashboard</h3>
              <p className="text-sm text-gray-500">Manage your courses</p>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400 ml-auto" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        )}
        
        {userData?.role === 'admin' && (
          <a href="https://admin.lawlevelup.online" target="_blank" rel="noopener noreferrer" className="flex items-center p-4 bg-white rounded-lg shadow hover:shadow-md">
            <div className="bg-red-100 p-3 rounded-full mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium text-lg text-gray-800">Admin Panel</h3>
              <p className="text-sm text-gray-500">Access administrative tools</p>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400 ml-auto" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        )}
      </div>
      
      {/* Sign Out Button */}
      <div className="mt-6 mb-4">
        <button 
          onClick={() => signOut()}
          className="w-full py-4 bg-gray-100 text-gray-700 text-lg font-medium rounded-lg flex items-center justify-center hover:bg-gray-200 transition duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out
        </button>
      </div>
    </div>
  );
} 