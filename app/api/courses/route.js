import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import User from '@/models/User';
import { NextResponse } from 'next/server';

// Custom error handler for consistency
const errorHandler = (message, statusCode, error = null) => {
  const errorDetails = error ? (error.message || error.toString()) : '';
  console.error(`API Error (${statusCode}):`, message, errorDetails);
  return NextResponse.json({ 
    error: message,
    details: errorDetails || undefined 
  }, { status: statusCode });
};

// Get all published courses with pagination and filtering options
export async function GET(request) {
  try {
    console.log('GET /api/courses - Start');
    const url = new URL(request.url);
    
    // Extract query parameters for pagination and filtering
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search');
    const sortBy = url.searchParams.get('sortBy') || 'createdAt';
    const sortOrder = url.searchParams.get('sortOrder') === 'asc' ? 1 : -1;
    
    const skip = (page - 1) * limit;
    
    try {
      console.log('Connecting to database...');
      await connectToDatabase();
      console.log('Database connected successfully');
    } catch (dbError) {
      console.error('Database connection failed:', dbError);
      return errorHandler('Database connection failed', 500, dbError);
    }
    
    // Build the filter query
    let query = { isPublished: true };
    
    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.$or = [
        { courseTitle: { $regex: search, $options: 'i' } },
        { courseDescription: { $regex: search, $options: 'i' } }
      ];
    }
    
    console.log('Query filter:', JSON.stringify(query));
    
    // Execute the query with pagination
    let courses;
    try {
      courses = await Course.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .select('-courseContent') // Exclude detailed content for list view
        .lean();
      
      console.log(`Found ${courses.length} courses`);
    } catch (queryError) {
      console.error('Error executing course query:', queryError);
      return errorHandler('Failed to query courses', 500, queryError);
    }
    
    // Get the total count for pagination
    let total;
    try {
      total = await Course.countDocuments(query);
      console.log(`Total courses matching query: ${total}`);
    } catch (countError) {
      console.error('Error counting courses:', countError);
      return errorHandler('Failed to count courses', 500, countError);
    }
    
    // Collect all educator IDs
    const educatorIds = courses.map(course => course.educator).filter(Boolean);
    
    // Fetch educator information
    let educators = {};
    if (educatorIds.length > 0) {
      try {
        const educatorData = await User.find({ 
          _id: { $in: educatorIds } 
        }).select('_id name imageUrl').lean();
        
        // Create a map of educator IDs to educator data
        educators = educatorData.reduce((acc, educator) => {
          acc[educator._id] = educator;
          return acc;
        }, {});
        
        console.log(`Found information for ${Object.keys(educators).length} educators`);
      } catch (educatorError) {
        console.warn('Error fetching educator information:', educatorError);
        // Continue even if educator lookup fails
      }
    }
    
    // Convert ObjectId to string and format the response
    const formattedCourses = courses.map(course => {
      // Get educator information
      const educatorInfo = educators[course.educator] || null;
      
      return {
        ...course,
        _id: course._id.toString(),
        courseContent: undefined,
        enrolledStudents: course.enrolledStudents || [],
        courseRatings: course.courseRatings || [],
        // Include educator information
        educator: educatorInfo || { 
          _id: course.educator,
          name: "Educator" // Default name if educator not found
        }
      };
    });
    
    console.log('GET /api/courses - Success');
    return NextResponse.json({
      courses: formattedCourses,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    });
    
  } catch (error) {
    console.error('Unhandled error in GET /api/courses:', error);
    return errorHandler('Internal server error', 500, error);
  }
} 