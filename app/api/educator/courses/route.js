import { NextResponse } from 'next/server';
import { clerkClient } from '@clerk/clerk-sdk-node';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import { uploadToCloudinary } from '@/lib/cloudinary';

// Create a new course
export async function POST(request) {
  try {
    // Get the current user from Clerk
    const auth = getAuth(request);
    const userId = auth.userId;
    
    // Check if user is authenticated
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' }, 
        { status: 401 }
      );
    }
    
    // Get the user from Clerk
    const user = await clerkClient.users.getUser(userId);
    const role = user?.publicMetadata?.role;
    
    // Check if user is educator or admin
    if (role !== 'educator' && role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Only educators can create courses' }, 
        { status: 403 }
      );
    }
    
    // Parse form data
    const formData = await request.formData();
    const title = formData.get('title');
    const description = formData.get('description');
    const price = parseFloat(formData.get('price'));
    const category = formData.get('category');
    const level = formData.get('level');
    const thumbnail = formData.get('thumbnail');
    
    // Validate required fields
    if (!title || !description || isNaN(price) || !category || !level) {
      return NextResponse.json(
        { error: 'Missing required fields' }, 
        { status: 400 }
      );
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Upload thumbnail to Cloudinary if provided
    let thumbnailUrl = '';
    if (thumbnail) {
      const uploadResult = await uploadToCloudinary(
        await thumbnail.arrayBuffer(), 
        'lawlevelup/courses'
      );
      thumbnailUrl = uploadResult.secure_url;
    }
    
    // Create new course
    const course = await Course.create({
      title,
      description,
      price,
      category,
      level,
      thumbnail: thumbnailUrl,
      creator: userId,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    return NextResponse.json(course);
  } catch (error) {
    console.error('Error creating course:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}

// Get all courses for the current educator
export async function GET(request) {
  try {
    // Get the current user from Clerk
    const auth = getAuth(request);
    const userId = auth.userId;
    
    // Check if user is authenticated
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' }, 
        { status: 401 }
      );
    }
    
    // Get the user from Clerk
    const user = await clerkClient.users.getUser(userId);
    const role = user?.publicMetadata?.role;
    
    // Check if user is educator or admin
    if (role !== 'educator' && role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Only educators can access their courses' }, 
        { status: 403 }
      );
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;
    
    // Get courses for the current educator
    const courses = await Course.find({ creator: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    
    // Get total count
    const total = await Course.countDocuments({ creator: userId });
    
    return NextResponse.json({
      courses,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching educator courses:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
} 