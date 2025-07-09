import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuth } from '@clerk/nextjs/server';
import User from '@/models/User';
import { inngest } from '@/lib/inngest';

export async function PUT(request) {
  try {
    // Retrieve the authenticated user ID from Clerk
    const { userId } = getAuth(request);
    
    // Check authentication
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Connect to database
    await connectToDatabase();
    
    // Get request body
    const body = await request.json();
    
    // Find the user in MongoDB using the clerkId
    const user = await User.findOne({ clerkId: userId });
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }
    
    // Define allowed fields for update
    const allowedFields = ['name', 'bio', 'profileImage'];
    let isUpdated = false;
    
    // Loop through allowed fields and update if provided in the request
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        user[field] = body[field];
        isUpdated = true;
      }
    }
    
    // If no valid fields were provided for update
    if (!isUpdated) {
      return NextResponse.json(
        { success: false, message: 'No valid fields to update' },
        { status: 400 }
      );
    }
    
    // Update the `updatedAt` timestamp and save the user document
    user.updatedAt = new Date();
    await user.save();
    
    // Send event to Inngest for user profile update
    await inngest.send({
      name: 'user/updated',
      data: {
        userId: user._id.toString(),
        updateType: 'profile_manual',
        userData: user.toObject()
      }
    });
    
    // Respond with the updated user data
    return NextResponse.json({
      success: true,
      message: 'User updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        bio: user.bio
      }
    });
    
  } catch (error) {
    // Log and return an error response if something goes wrong
    console.error('Error updating user:', error);
    return NextResponse.json(
      { success: false, message: 'Error updating user' },
      { status: 500 }
    );
  }
}
