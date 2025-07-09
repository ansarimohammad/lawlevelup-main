import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';
import { getAuth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/clerk-sdk-node';

// Fallback user data when MongoDB connection fails
const createFallbackUserData = async (userId) => {
  try {
    // Try to get user data from Clerk
    const clerkUser = await clerkClient.users.getUser(userId);
    
    if (!clerkUser) {
      return null;
    }
    
    // Create a fallback user object from Clerk data
    return {
      _id: clerkUser.id,
      name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim(),
      email: clerkUser.emailAddresses[0]?.emailAddress || '',
      role: clerkUser.publicMetadata?.role || 'student',
      imageUrl: clerkUser.imageUrl || '',
      enrolledCourses: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('API: Error creating fallback user data:', error);
    return null;
  }
};

export async function GET(request) {
  try {
    // Get the current user from Clerk
    const { userId } = getAuth(request);  // Use getAuth to retrieve the userId
    
    // Get userId from query params if not available from auth
    const url = new URL(request.url);
    const queryUserId = url.searchParams.get('userId');
    const userIdToUse = userId || queryUserId;
    
    console.log(`API: Fetching user data for userId: ${userIdToUse}`);
    
    // Check if user is authenticated
    if (!userIdToUse) {
      console.error('API: No user ID provided');
      return NextResponse.json(
        { error: 'Unauthorized' }, 
        { status: 401 }
      );
    }
    
    try {
      await connectToDatabase();
      console.log('API: Connected to database');
    
      // Get user with _id matching the Clerk user ID
      let user = await User.findOne({ _id: userIdToUse }).lean();
      let syncedWithClerk = false;
      
      // If user doesn't exist in our database, try to create from Clerk data
      if (!user) {
        console.log(`API: User not found in MongoDB, fetching from Clerk: ${userIdToUse}`);
        
        try {
          // Get user from Clerk
          const clerkUser = await clerkClient.users.getUser(userIdToUse);
          
          if (clerkUser) {
            const email = clerkUser.emailAddresses[0]?.emailAddress;
            const firstName = clerkUser.firstName || '';
            const lastName = clerkUser.lastName || '';
            
            // Get role from Clerk metadata
            const role = clerkUser.publicMetadata?.role || 'student';
            
            // Create a new user in MongoDB
            const newUser = new User({
              _id: userIdToUse,
              name: `${firstName} ${lastName}`.trim(),
              email: email || '',
              role: role,
              imageUrl: clerkUser.imageUrl || '',
              enrolledCourses: []
            });
            
            await newUser.save();
            console.log(`API: Created new user in MongoDB: ${userIdToUse}, role: ${role}`);
            
            user = newUser.toObject();
            syncedWithClerk = true;
          }
        } catch (clerkError) {
          console.error('API: Error fetching/creating user from Clerk:', clerkError);
        }
      } else {
        // User exists, sync with Clerk to ensure role is consistent
        console.log(`API: User found in MongoDB: ${user._id}, role: ${user.role}`);
        
        try {
          // Get user from Clerk
          const clerkUser = await clerkClient.users.getUser(userIdToUse);
          
          if (clerkUser) {
            const clerkRole = clerkUser.publicMetadata?.role;
            
            // Check if roles are inconsistent
            if (clerkRole && clerkRole !== user.role) {
              console.log(`API: Role mismatch - MongoDB: ${user.role}, Clerk: ${clerkRole}`);
              
              // Determine which role to use (prefer MongoDB's role)
              const finalRole = user.role || clerkRole;
              
              // Update Clerk's metadata with MongoDB role
              await clerkClient.users.updateUser(userIdToUse, {
                publicMetadata: {
                  ...clerkUser.publicMetadata,
                  role: finalRole,
                  lastUpdated: new Date().toISOString()
                }
              });
              
              console.log(`API: Updated Clerk role to: ${finalRole}`);
              syncedWithClerk = true;
            }
          }
        } catch (syncError) {
          console.error('API: Error syncing with Clerk:', syncError);
        }
      }
      
      // If we still don't have a user, use fallback
      if (!user) {
        console.error(`API: User not found in MongoDB or Clerk: ${userIdToUse}`);
        
        // Try to get fallback data from Clerk
        const clerkUser = await clerkClient.users.getUser(userIdToUse);
        
        if (clerkUser) {
          console.log('API: Creating fallback user from Clerk data');
          
          // Create a minimal user object from Clerk data
          const fallbackUser = {
            _id: clerkUser.id,
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim(),
            email: clerkUser.emailAddresses[0]?.emailAddress || '',
            role: clerkUser.publicMetadata?.role || 'student',
            imageUrl: clerkUser.imageUrl || '',
            enrolledCourses: [],
            _fallback: true
          };
          
          return NextResponse.json(fallbackUser);
        }
        
        return NextResponse.json(
          { error: 'User not found' }, 
          { status: 404 }
        );
      }
      
      // Ensure _id is returned as a string and enrolledCourses is an array
      const userData = {
        ...user,
        _id: user._id.toString(),
        enrolledCourses: Array.isArray(user.enrolledCourses) ? 
          user.enrolledCourses.map(id => id.toString()) : [],
        _syncedWithClerk: syncedWithClerk
      };
      
      return NextResponse.json(userData);
      
    } catch (dbError) {
      console.error('API: Database error:', dbError);
      return NextResponse.json(
        { error: 'Database connection failed', message: dbError.message }, 
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('API: Error in user data route:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message }, 
      { status: 500 }
    );
  }
}
