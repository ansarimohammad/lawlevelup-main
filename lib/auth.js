import { clerkClient } from '@clerk/clerk-sdk-node';
import { connectToDatabase } from './mongodb';
import User from '@/models/User';

/**
 * Get user role from MongoDB based on Clerk ID
 * @param {string} clerkId - The Clerk user ID
 * @returns {Promise<string>} - The user role
 */
export const getUserRole = async (clerkId) => {
  try {
    await connectToDatabase();
    const user = await User.findOne({ clerkId });
    return user?.role || 'student';
  } catch (error) {
    console.error('Error getting user role:', error);
    return 'student';
  }
};

/**
 * Update user role in both Clerk and MongoDB
 * @param {string} clerkId - The Clerk user ID
 * @param {string} role - The new role
 * @returns {Promise<boolean>} - Success status
 */
export const updateUserRole = async (clerkId, role) => {
  try {
    // Update role in Clerk metadata
    await clerkClient.users.updateUser(clerkId, {
      publicMetadata: { role }
    });
    
    // Update role in MongoDB
    await connectToDatabase();
    await User.findOneAndUpdate(
      { clerkId },
      { role },
      { new: true }
    );
    
    return true;
  } catch (error) {
    console.error('Error updating user role:', error);
    return false;
  }
};

/**
 * Check if the current user has the required role
 * @param {string} requiredRole - The required role
 * @param {string} userRole - The user's role
 * @returns {boolean} - Whether the user has the required role
 */
export const hasRequiredRole = (requiredRole, userRole) => {
  if (requiredRole === 'admin') {
    return userRole === 'admin';
  }
  
  if (requiredRole === 'educator') {
    return userRole === 'educator' || userRole === 'admin';
  }
  
  return true; // Everyone has student role access
};

// Export environment variables for Clerk
export const clerkConfig = {
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
  webhookSecret: process.env.CLERK_WEBHOOK_SECRET
};

// Export constants for roles
export const ROLES = {
  ADMIN: 'admin',
  EDUCATOR: 'educator',
  STUDENT: 'student'
}; 