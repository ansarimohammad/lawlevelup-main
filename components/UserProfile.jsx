'use client';

import { useState } from 'react';
import { UserProfile as ClerkUserProfile } from '@clerk/nextjs';
import { useAppSelector } from '@/redux/hooks';

/**
 * Custom user profile component that integrates Clerk's UserProfile
 * with our application's styling and functionality
 */
export default function UserProfile() {
  const [activeTab, setActiveTab] = useState('account');
  const { userData } = useAppSelector(state => state.user);

  const tabs = [
    { id: 'account', label: 'Account' },
    { id: 'security', label: 'Security' },
    { id: 'appearance', label: 'Appearance' }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800">Your Profile</h1>
          {userData && (
            <div className="mt-2 text-sm text-gray-500">
              {userData.role === 'admin' ? (
                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full">Admin</span>
              ) : userData.role === 'educator' ? (
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Educator</span>
              ) : (
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">Student</span>
              )}
            </div>
          )}
        </div>
        
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-6 text-sm font-medium ${
                  activeTab === tab.id
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="p-6">
          <ClerkUserProfile 
            appearance={{
              elements: {
                rootBox: "mx-auto",
                card: "shadow-none p-0",
                navbar: "hidden",
                pageScrollBox: "p-0"
              }
            }}
            path="/profile"
            routing="path"
          />
        </div>
      </div>
    </div>
  );
} 