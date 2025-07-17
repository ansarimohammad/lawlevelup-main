import { NextResponse } from 'next/server';
import { clerkClient } from '@clerk/clerk-sdk-node';
import { auth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request) {
  try {
    // Get the current user from Clerk
    const { userId } = await auth();
    
    // Check if user is authenticated
    if (!userId) {
      return NextResponse.json(
        { authenticated: false, error: 'Not authenticated' }, 
        { status: 401 }
      );
    }
    
    // Get the user from Clerk
    const user = await clerkClient.users.getUser(userId);
    
    // Get role from metadata
    let role = user?.publicMetadata?.role;
    
    // If role is not in Clerk metadata, check our database
    if (!role) {
      await connectToDatabase();
      const dbUser = await User.findOne({ clerkId: userId });
      role = dbUser?.role || 'student';
      
      // Update Clerk metadata with the role from our database
      if (dbUser?.role) {
        await clerkClient.users.updateUser(userId, {
          publicMetadata: { role: dbUser.role }
        });
      }
    }
    
    // Always allow educator and admin roles to proceed
    return NextResponse.json({
      authenticated: true,
      role,
      userId,
      name: user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.username
    });
  } catch (error) {
    console.error('Error checking role:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
} 