'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

export default function MobileAppHero() {
  const { isSignedIn, user } = useUser();
  const [greeting, setGreeting] = useState('');
  
  // Get appropriate greeting based on time of day
  useEffect(() => {
    const hour = new Date().getHours();
    let newGreeting = '';
    
    if (hour < 12) {
      newGreeting = 'Good Morning';
    } else if (hour < 18) {
      newGreeting = 'Good Afternoon';
    } else {
      newGreeting = 'Good Evening';
    }
    
    setGreeting(newGreeting);
  }, []);
  
  return (
    <div className="bg-white pb-4 mobile-app-hero">
      {/* Greeting Section */}
      <div className="px-4 pt-2 pb-2 flex justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            {greeting}, {isSignedIn ? (user?.firstName || 'User') : 'Guest'}
          </h2>
          <p className="text-sm text-gray-500">Welcome to LawLevelUp</p>
        </div>
        {isSignedIn ? (
          <div className="w-10 h-10 rounded-full overflow-hidden">
            <Image 
              src={user?.imageUrl || '/assets/images/default-avatar.png'} 
              alt="Profile"
              width={40}
              height={40}
              className="object-cover"
            />
          </div>
        ) : (
          <Link href="/auth/sign-in" className="bg-blue-600 text-white text-sm rounded-full px-4 py-1 flex items-center">
            Sign In
          </Link>
        )}
      </div>
      
      {/* Featured Banner */}
      <div className="mx-4 mt-2 mb-4 bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl overflow-hidden shadow-lg">
        <div className="relative p-4">
          <div className="w-3/5 relative z-10">
            <h2 className="text-white font-bold text-xl leading-tight">Elevate Your Legal Career</h2>
            <p className="text-blue-100 text-sm mt-1 mb-3">Access premium legal courses by industry experts</p>
            <Link 
              href="/courses" 
              className="bg-white text-blue-600 text-sm font-semibold px-4 py-2 rounded-lg shadow inline-block"
            >
              Start Learning
            </Link>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-2/5 overflow-hidden">
            <div className="relative w-full h-full">
              <Image 
                src="/assets/images/hero-image.png" 
                alt="Legal Professional" 
                fill
                className="object-cover object-left"
                style={{ opacity: 0.85 }}
              />
              {/* Add overlay gradient for better text visibility */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-transparent"></div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Quick Access Section */}
      <div className="px-4 pb-2">
        <h3 className="text-base font-semibold text-gray-800 mb-3">Quick Access</h3>
        <div className="grid grid-cols-4 gap-2">
          <Link href="/courses" className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="text-xs text-gray-700">Courses</span>
          </Link>
          
          <Link href={isSignedIn ? "/my-enrollments" : "/auth/sign-in"} className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="text-xs text-gray-700">My Learning</span>
          </Link>
          
          <Link href="/contact" className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mb-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <span className="text-xs text-gray-700">Support</span>
          </Link>
          
          <Link href="/profile" className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mb-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <span className="text-xs text-gray-700">Profile</span>
          </Link>
        </div>
      </div>
    </div>
  );
} 