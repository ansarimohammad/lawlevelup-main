'use client';

import UserProfile from '@/components/UserProfile';
import MobileAppProfile from '@/components/MobileAppProfile';
import ProtectedRoute from '@/components/ProtectedRoute';
import { ROLES } from '@/lib/auth-client';

// ProfileContent is a client component that handles the conditional rendering
function ProfileContent() {
  // We'll do the app detection directly in the mobile component
  // This simplifies the structure and avoids RSC serialization issues
  return (
    <>
      {/* The mobile component will internally handle whether to render or not */}
      <MobileAppProfile />
      
      {/* Regular profile that always renders (but will be hidden by CSS when in app mode) */}
      <div className="desktop-only">
        <UserProfile />
      </div>
    </>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute requiredRole={ROLES.STUDENT}>
      <ProfileContent />
    </ProtectedRoute>
  );
} 