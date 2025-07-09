'use client';

import { SignIn, SignUp } from "@clerk/nextjs";
import { usePathname } from "next/navigation";

export default function ClerkAuthPage({ params }) {
  const pathname = usePathname();
  
  const appearance = {
    elements: {
      rootBox: "w-full",
      card: "shadow-none p-0",
      navbar: "hidden",
      headerTitle: "text-2xl font-bold text-center text-gray-900 mb-4",
      headerSubtitle: "text-center text-gray-500 mb-6",
      socialButtonsBlockButton: "border border-gray-300 hover:bg-gray-50",
      formButtonPrimary: "bg-blue-600 hover:bg-blue-700",
      footerActionLink: "text-blue-600 hover:text-blue-800"
    }
  };
  
  // Determine which component to render based on the path
  if (pathname.includes('/sign-up')) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-4">
          Create your account
        </h2>
        <SignUp 
          routing="path" 
          path="/auth/sign-up" 
          signInUrl="/auth/sign-in" 
          appearance={appearance} 
        />
      </div>
    );
  }
  
  // Default to sign-in
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-4">
        Sign in to your account
      </h2>
      <SignIn 
        routing="path" 
        path="/auth/sign-in" 
        signUpUrl="/auth/sign-up" 
        appearance={appearance} 
      />
    </div>
  );
} 