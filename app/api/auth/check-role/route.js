import { NextResponse } from 'next/server';
import { clerkClient } from '@clerk/clerk-sdk-node';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request) {
  try {
    // Get the current user from Clerk
    const auth = getAuth(request);
    const userId = auth.userId;
    
    // Check if user is authenticated
    if (!userId) {
      return NextResponse.json(
        { authenticated: false }, 
        { status: 200 }
      );
    }
    
    // Get the user from Clerk
    const user = await clerkClient.users.getUser(userId);
    
    // Get role from metadata or check in our database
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
    
    return NextResponse.json({
      authenticated: true,
      role,
      userId
    });
  } catch (error) {
    console.error('Error checking role:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
} 