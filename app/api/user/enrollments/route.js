import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';
import Course from '@/models/Course';
import Purchase from '@/models/Purchase';

export async function GET(request) {
  try {
    const auth = getAuth(request);
    const userId = auth.userId;
    
    // Check authentication
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Find the user to get enrolled courses
    const user = await User.findById(userId).lean();
    
    if (!user || !Array.isArray(user.enrolledCourses) || user.enrolledCourses.length === 0) {
      return NextResponse.json({
        enrolledCourses: []
      });
    }
    
    // Find course details
    const courses = await Course.find({ _id: { $in: user.enrolledCourses } })
      .select('_id title thumbnailUrl shortDescription createdAt')
      .lean();
    
    // Find purchase dates if available
    const purchases = await Purchase.find({ 
      user: userId,
      course: { $in: user.enrolledCourses }
    }).lean();
    
    // Create a map of purchase dates by course ID
    const purchaseDates = {};
    if (purchases && purchases.length > 0) {
      purchases.forEach(purchase => {
        if (purchase.course && purchase.purchaseDate) {
          purchaseDates[purchase.course.toString()] = purchase.purchaseDate;
        }
      });
    }
    
    // Attach purchase date to each course
    const enrolledCourses = courses.map(course => {
      return {
        ...course,
        _id: course._id.toString(),
        purchaseDate: purchaseDates[course._id.toString()] || course.createdAt
      };
    });
    
    // Sort by purchase date (newest first)
    enrolledCourses.sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
    
    return NextResponse.json({
      enrolledCourses
    });
    
  } catch (error) {
    console.error('Error fetching enrolled courses:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 