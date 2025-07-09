'use client';

import UserProfile from '@/components/UserProfile';
import ProtectedRoute from '@/components/ProtectedRoute';
import { ROLES } from '@/lib/auth';

export default function ProfilePage() {
  return (
    <ProtectedRoute requiredRole={ROLES.STUDENT}>
      <UserProfile />
    </ProtectedRoute>
  );
} 