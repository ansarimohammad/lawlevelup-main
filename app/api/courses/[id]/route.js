import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import Purchase from '@/models/Purchase';
import User from '@/models/User';
import mongoose from 'mongoose';

// Custom error handler for consistency
const errorHandler = (message, statusCode, error = null) => {
  const errorDetails = error ? (error.message || error.toString()) : '';
  console.error(`API Error (${statusCode}):`, message, errorDetails);
  return NextResponse.json({ 
    error: message,
    details: errorDetails || undefined 
  }, { status: statusCode });
};

// Get a specific course by ID
export async function GET(request, { params }) {
  try {
    console.log('GET /api/courses/[id] - Start', { id: params.id });
    const { id } = params;

    if (!id) {
      return errorHandler('Course ID is required', 400);
    }

    // Validate MongoDB ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorHandler('Invalid course ID format', 400);
    }

    try {
      console.log('Connecting to database...');
      const conn = await connectToDatabase();
      console.log('Database connected successfully', {
        host: conn.connection.host,
        name: conn.connection.name
      });
    } catch (dbError) {
      console.error('Database connection failed:', dbError);
      return errorHandler('Database connection failed', 500, dbError);
    }

    // Find the course by ID
    console.log('Querying course:', id);
    let course;
    try {
      course = await Course.findById(id).lean();
      console.log('Course query result:', course ? {
        id: course._id,
        title: course.courseTitle,
        hasContent: Array.isArray(course.courseContent)
      } : 'Not found');
    } catch (queryError) {
      console.error('Course query failed:', queryError);
      return errorHandler('Failed to query course', 500, queryError);
    }

    if (!course) {
      return errorHandler('Course not found', 404);
    }

    // Check if the user is authenticated
    const { userId } = getAuth(request);
    let isPurchased = false;
    let isEnrolled = false;

    if (userId) {
      console.log('Checking purchase status for user:', userId);
      try {
        // Check if the user has purchased the course
        const purchase = await Purchase.findOne({ 
          user: userId,
          course: course._id,
          status: 'completed'
        }).lean();
        isPurchased = !!purchase;
        
        // Check if the user is enrolled in the course
        const user = await User.findOne({ _id: userId }).lean();
        if (user && user.enrolledCourses) {
          // Convert enrolledCourses to strings for comparison if they're ObjectIds
          isEnrolled = user.enrolledCourses.some(courseId => 
            courseId.toString() === course._id.toString()
          );
        }
        
        // Also check the course's enrolledStudents array
        if (course.enrolledStudents && Array.isArray(course.enrolledStudents)) {
          isEnrolled = isEnrolled || course.enrolledStudents.includes(userId);
        }
        
        console.log('Enrollment status:', {
          isPurchased: isPurchased ? 'Yes' : 'No',
          isEnrolled: isEnrolled ? 'Yes' : 'No'
        });
      } catch (enrollmentError) {
        console.warn('Failed to check enrollment status:', enrollmentError);
        // Don't fail the request if enrollment check fails
      }
    }

    // Get educator information if available
    let educatorInfo = null;
    if (course.educator) {
      try {
        educatorInfo = await User.findById(course.educator).select('_id name imageUrl').lean();
        console.log('Educator info:', educatorInfo ? 'Found' : 'Not found');
      } catch (educatorError) {
        console.warn('Failed to fetch educator info:', educatorError);
        // Don't fail the request if educator lookup fails
      }
    }

    // Prepare the response
    const response = {
      ...course,
      _id: course._id.toString(),
      isPurchased,
      isEnrolled: isPurchased || isEnrolled, // User can access if either purchased or enrolled
      courseContent: course.courseContent || [],
      enrolledStudents: course.enrolledStudents || [],
      courseRatings: course.courseRatings || [],
      // Include educator information
      educator: educatorInfo || { 
        _id: course.educator,
        name: "Educator" // Default name if educator not found
      }
    };

    console.log('GET /api/courses/[id] - Success');
    return NextResponse.json(response);
  } catch (error) {
    console.error('Unhandled error in GET /api/courses/[id]:', error);
    return errorHandler('Internal server error', 500, error);
  }
}

// Update a course (educators only)
export async function PATCH(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return errorHandler('Course ID is required', 400);
    }

    // Check if user is authenticated
    const { userId } = getAuth(request);

    if (!userId) {
      return errorHandler('Unauthorized', 401);
    }

    await connectToDatabase();

    // Find the course
    const course = await Course.findById(id).lean();

    if (!course) {
      return errorHandler('Course not found', 404);
    }

    // Check if the user is the creator of the course
    if (course.creator.toString() !== userId) {
      return errorHandler('Forbidden - You can only update your own courses', 403);
    }

    // Get the updated data from the request
    const updates = await request.json();

    // Perform validation on updates (e.g., ensure required fields are present)
    if (!updates.courseTitle || !updates.courseDescription) {
      return errorHandler('Missing required fields: courseTitle or courseDescription', 400);
    }

    // Update the course in the database
    const updatedCourse = await Course.findByIdAndUpdate(id, { 
      ...updates,
      updatedAt: new Date() 
    }, { new: true }).lean();

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.error('Error updating course:', error);
    return errorHandler('Internal server error', 500);
  }
}

// Delete a course (educators only)
export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return errorHandler('Course ID is required', 400);
    }

    // Check if user is authenticated
    const { userId } = getAuth(request);

    if (!userId) {
      return errorHandler('Unauthorized', 401);
    }

    await connectToDatabase();

    // Find the course
    const course = await Course.findById(id).lean();

    if (!course) {
      return errorHandler('Course not found', 404);
    }

    // Check if the user is the creator of the course
    if (course.creator.toString() !== userId) {
      return errorHandler('Forbidden - You can only delete your own courses', 403);
    }

    // Delete the course and related purchases (optional)
    await Course.findByIdAndDelete(id);
    await Purchase.deleteMany({ courseId: id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting course:', error);
    return errorHandler('Internal server error', 500);
  }
}
