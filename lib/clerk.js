import { clerkClient } from '@clerk/nextjs/server';
import { clerkConfig } from './auth';

/**
 * Initialize the Clerk client with environment variables
 */
export const initClerk = () => {
  if (!clerkConfig.secretKey) {
    throw new Error('Missing Clerk secret key');
  }
};

/**
 * Get a user from Clerk by ID
 * @param {string} userId - The Clerk user ID
 * @returns {Promise<Object>} - The Clerk user object
 */
export const getClerkUser = async (userId) => {
  try {
    return await clerkClient.users.getUser(userId);
  } catch (error) {
    console.error('Error getting Clerk user:', error);
    return null;
  }
};

/**
 * Update a user's metadata in Clerk
 * @param {string} userId - The Clerk user ID
 * @param {Object} metadata - The metadata to update
 * @returns {Promise<Object>} - The updated Clerk user object
 */
export const updateClerkUserMetadata = async (userId, metadata) => {
  try {
    return await clerkClient.users.updateUser(userId, {
      publicMetadata: metadata
    });
  } catch (error) {
    console.error('Error updating Clerk user metadata:', error);
    return null;
  }
};

/**
 * Get all users from Clerk
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - Array of Clerk user objects
 */
export const getAllClerkUsers = async (options = {}) => {
  try {
    const { limit = 100, offset = 0 } = options;
    return await clerkClient.users.getUserList({
      limit,
      offset
    });
  } catch (error) {
    console.error('Error getting Clerk users:', error);
    return [];
  }
}; 