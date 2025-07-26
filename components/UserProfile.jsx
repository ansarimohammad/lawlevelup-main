'use client';

import { useState } from 'react';
import { UserProfile as ClerkUserProfile } from '@clerk/nextjs';
import { useAppSelector } from '@/redux/hooks';
import { useIsAndroidApp } from '@/lib/deviceDetect';

/**
 * Custom user profile component that integrates Clerk's UserProfile
 * with our application's styling and functionality
 */
export default function UserProfile() {
  const [activeTab, setActiveTab] = useState('account');
  const { userData } = useAppSelector(state => state.user);
  const isAndroidApp = useIsAndroidApp();

  const tabs = [
    { id: 'account', label: 'Account' },
    { id: 'security', label: 'Security' },
    { id: 'appearance', label: 'Appearance' }
  ];

  return (
    <div className={`w-full ${isAndroidApp ? 'pb-28' : 'px-4 py-8'} mx-auto max-w-3xl`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Your Profile</h1>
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

        <div className="border-b border-gray-200 overflow-x-auto">
          <nav className="flex -mb-px min-w-full">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 sm:py-4 px-3 sm:px-6 text-xs sm:text-sm font-medium flex-1 text-center ${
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

        <div className="p-4 sm:p-6">
          <ClerkUserProfile
            appearance={{
              elements: {
                rootBox: "mx-auto w-full",
                card: "shadow-none p-0",
                navbar: "hidden",
                pageScrollBox: "p-0",
                formFieldInput: "w-full rounded-md px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                formButtonPrimary: "w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md",
                formButtonReset: "w-full sm:w-auto px-4 py-2 border border-gray-300 text-gray-700 rounded-md",
                formResendCodeLink: "text-blue-600 hover:text-blue-800",
                header: "text-lg font-semibold",
                profileSectionTitle: "text-base font-medium",
                profileSectionPrimary: "mt-3",
                profileSectionContent: "mt-2",
                avatarImageContainer: "w-16 h-16 sm:w-24 sm:h-24",
                userPreviewMainIdentifier: "text-base font-semibold",
                userPreviewSecondaryIdentifier: "text-sm text-gray-600",
                // Make form fields full width on mobile
                formFieldRow: "w-full block sm:flex sm:space-x-2 mb-4",
                formFieldRowItem: "w-full mb-4 sm:mb-0",
                formFieldLabel: "block mb-1 font-medium text-sm",
                // Fix container padding
                page: "p-2 sm:p-4",
                main: "p-0",
                badge: "ml-2",
                // Add padding to account section elements
                profileSection: "py-4",
                profilePage: "p-2 sm:p-4",
                accountPageContainer: "p-2 sm:p-4",
                accordion: "py-3",
                accordionContent: "py-2 px-1",
                accountSettingsSection: "py-3 px-1",
              },
              variables: {
                // Increase spacing for form elements
                spacingUnit: '0.375rem',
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