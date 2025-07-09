import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

/**
 * Sync a Clerk user with our MongoDB database
 * @param {Object} user - The Clerk user object
 * @returns {Promise<Object>} - The synced user from MongoDB
 */
export async function syncClerkUser(user) {
  console.log('Syncing Clerk user to MongoDB:', user.id);
  
  try {
    await connectToDatabase();
    
    // Create a user object based on Clerk data
    const userData = {
      _id: user.id,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      email: user.emailAddresses[0]?.emailAddress || '',
      role: user.publicMetadata?.role || 'student',
      imageUrl: user.imageUrl || '',
      // Preserve existing enrolled courses if any
      updatedAt: new Date()
    };
    
    console.log('User data to sync:', userData);
    
    // Use findOneAndUpdate with upsert to handle both create and update
    const updatedUser = await User.findOneAndUpdate(
      { _id: user.id },
      userData,
      { 
        new: true, // Return the updated document
        upsert: true, // Create if it doesn't exist
        setDefaultsOnInsert: true, // Apply schema defaults for new documents
      }
    );
    
    console.log('User synced successfully:', updatedUser._id);
    return updatedUser;
  } catch (error) {
    console.error('Error syncing Clerk user to MongoDB:', error);
    throw error;
  }
}

/**
 * Get a user from MongoDB by Clerk ID
 * @param {string} clerkId - The Clerk user ID
 * @returns {Promise<Object>} - The user from MongoDB
 */
export async function getUserByClerkId(clerkId) {
  try {
    await connectToDatabase();
    
    // Try to find the user by Clerk ID (which is stored as _id)
    const user = await User.findOne({ _id: clerkId });
    
    if (!user) {
      console.warn(`User not found for Clerk ID: ${clerkId}`);
      return null;
    }
    
    return user;
  } catch (error) {
    console.error('Error getting user by Clerk ID:', error);
    throw error;
  }
}

/**
 * Deletes a user from our database when they're deleted from Clerk
 */
export const deleteClerkUser = async (clerkUserId) => {
  try {
    await connectToDatabase();
    await User.findOneAndDelete({ _id: clerkUserId });
    console.log(`Deleted user: ${clerkUserId}`);
    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}; 