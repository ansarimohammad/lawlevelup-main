import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import { currentUser } from '@clerk/nextjs/server';
import { uploadToCloudinary } from '@/lib/cloudinary';

// Get course by ID
export async function GET(request, { params }) {
  try {
    // Get authenticated user using Clerk's currentUser helper
    const user = await currentUser();
    
    // Check if user is authenticated
    if (!user || !user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = user.id;

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    // Check if user is educator or admin (strict check for production)
    const userRole = user.publicMetadata?.role;
    const isVerified = user.privateMetadata?.verified === true;
    
    if (!userRole || (userRole !== 'educator' && userRole !== 'admin')) {
      console.warn(`Unauthorized access attempt to educator API: ${userId} with role ${userRole}`);
      return NextResponse.json({ error: 'Access denied. Educator role required.' }, { status: 403 });
    }
    
    // Skip verification check for now
    // (Verification check has been removed)

    // Connect to database
    await connectToDatabase();

    // Find course - use educator field as per the production schema
    const course = await Course.findOne({ _id: id, educator: userId }).lean();
    
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json({ course });
  } catch (error) {
    console.error('Error getting course:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Update course by ID
export async function PUT(request, { params }) {
  try {
    // Get authenticated user using Clerk's currentUser helper
    const user = await currentUser();
    
    // Check if user is authenticated
    if (!user || !user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = user.id;

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    // Check if user is educator or admin (strict check for production)
    const userRole = user.publicMetadata?.role;
    const isVerified = user.privateMetadata?.verified === true;
    
    if (!userRole || (userRole !== 'educator' && userRole !== 'admin')) {
      console.warn(`Unauthorized access attempt to educator API: ${userId} with role ${userRole}`);
      return NextResponse.json({ error: 'Access denied. Educator role required.' }, { status: 403 });
    }
    
    // Skip verification check for now
    // (Verification check has been removed)

    // Process form data
    const formData = await request.formData();
    
    // Connect to database
    await connectToDatabase();

    // Find course and verify ownership
    const course = await Course.findOne({ _id: id, educator: userId });
    
    if (!course) {
      return NextResponse.json({ error: 'Course not found or you do not have permission to edit it' }, { status: 404 });
    }

    // Create an updates object to track what needs to be updated
    const updates = {};

    // Only update fields that are provided in the request
    if (formData.has('title')) {
      updates.courseTitle = formData.get('title');
    }
    
    if (formData.has('description')) {
      updates.courseDescription = formData.get('description');
    }
    
    if (formData.has('price')) {
      updates.coursePrice = parseFloat(formData.get('price')) || 0;
    }
    
    if (formData.has('category')) {
      updates.courseCategory = formData.get('category');
    }
    
    if (formData.has('level')) {
      updates.courseLevel = formData.get('level');
    }
    
    if (formData.has('isPublished')) {
      updates.isPublished = formData.get('isPublished') === 'true';
    }
    
    if (formData.has('discount')) {
      updates.discount = parseInt(formData.get('discount')) || 0;
    }
    
    // Get course content JSON if provided
    const contentString = formData.get('content');
    if (contentString) {
      try {
        updates.courseContent = JSON.parse(contentString);
      } catch (e) {
        console.error('Error parsing course content:', e);
        return NextResponse.json({ error: 'Invalid course content format' }, { status: 400 });
      }
    }

    // Check if there's a thumbnail to upload
    const thumbnail = formData.get('thumbnail');
    if (thumbnail && thumbnail.size > 0) {
      try {
        // Convert file to a buffer that Cloudinary can process
        const bytes = await thumbnail.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        // Upload to Cloudinary
        const uploadResult = await uploadToCloudinary(buffer, {
          folder: 'course-thumbnails',
          resource_type: 'image'
        });
        
        if (uploadResult && uploadResult.secure_url) {
          updates.courseThumbnail = uploadResult.secure_url;
        }
      } catch (error) {
        console.error('Error uploading thumbnail:', error);
        // Continue with update even if thumbnail upload fails
      }
    }

    // Update timestamps
    updates.updatedAt = new Date();
    
    // Apply updates using $set to only update the fields that were provided
    const result = await Course.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true } // Return the updated document
    );

    return NextResponse.json({ 
      message: 'Course updated successfully',
      course: result
    });
  } catch (error) {
    console.error('Error updating course:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Delete course by ID
export async function DELETE(request, { params }) {
  try {
    // Get authenticated user using Clerk's currentUser helper
    const user = await currentUser();
    
    // Check if user is authenticated
    if (!user || !user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = user.id;

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    // Check if user is educator or admin (strict check for production)
    const userRole = user.publicMetadata?.role;
    const isVerified = user.privateMetadata?.verified === true;
    
    if (!userRole || (userRole !== 'educator' && userRole !== 'admin')) {
      console.warn(`Unauthorized access attempt to educator API: ${userId} with role ${userRole}`);
      return NextResponse.json({ error: 'Access denied. Educator role required.' }, { status: 403 });
    }
    
    // Skip verification check for now
    // (Verification check has been removed)
    
    // Additional security log for DELETE operations
    console.log(`DELETE course attempt: ${userId} (${userRole}) trying to delete course ${id}`);

    // Connect to database
    await connectToDatabase();

    // Find and delete course
    const result = await Course.deleteOne({ _id: id, educator: userId });
    
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Course not found or you do not have permission to delete it' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 