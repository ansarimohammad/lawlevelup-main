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
    let verified = user?.privateMetadata?.verified === true;
    
    // If role is not in Clerk metadata, check our database
    if (!role) {
      await connectToDatabase();
      const dbUser = await User.findOne({ clerkId: userId });
      role = dbUser?.role || 'student';
      verified = dbUser?.verified === true;
      
      // Update Clerk metadata with the role from our database
      if (dbUser?.role) {
        await clerkClient.users.updateUser(userId, {
          publicMetadata: { role: dbUser.role },
          privateMetadata: { 
            ...user?.privateMetadata,
            verified: dbUser.verified === true
          }
        });
      }
    }
    
    // Log role verification for audit purposes
    console.log(`Role verification: ${userId} has role ${role}, verification status: ${verified}`);
    
    // Additional security checks for sensitive roles
    if (role === 'admin' || role === 'educator') {
      // For production, you might want to check additional security factors
      // like IP address, last login time, etc.
      
      // Check if this user's account has any security flags
      await connectToDatabase();
      const securityCheck = await User.findOne({
        clerkId: userId,
        securityFlags: { $exists: true, $ne: [] }
      });
      
      if (securityCheck) {
        console.warn(`Security flags detected for user ${userId}: ${securityCheck.securityFlags}`);
        
        // For high risk flags, deny access
        if (securityCheck.securityFlags.some(flag => 
          ['suspicious_activity', 'compromised', 'blocked'].includes(flag)
        )) {
          return NextResponse.json(
            { authenticated: true, error: 'Account flagged for security review' }, 
            { status: 403 }
          );
        }
      }
    }
    
    return NextResponse.json({
      authenticated: true,
      role,
      userId,
      verified,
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