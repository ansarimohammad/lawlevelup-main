import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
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
    
    // Find completed purchases for this user
    const purchases = await Purchase.find({ 
      user: userId,
      status: 'completed' 
    }).lean();
    
    console.log("Purchases found:", purchases.length); // Debug log
    
    if (!purchases || purchases.length === 0) {
      return NextResponse.json({
        enrolledCourses: []
      });
    }
    
    // Extract course IDs from purchases
    const courseIds = purchases.map(purchase => purchase.course);
    
    console.log("Course IDs from purchases:", courseIds); // Debug log
    
    // Find course details
    const courses = await Course.find({ _id: { $in: courseIds } })
      .select('_id courseTitle courseThumbnail courseDescription coursePrice courseLevel')
      .lean();
    
    console.log("Courses from database:", courses); // Debug log
    
    // Create a map of purchase dates by course ID
    const purchaseDates = {};
    purchases.forEach(purchase => {
      if (purchase.course) {
        const courseIdStr = purchase.course.toString();
        purchaseDates[courseIdStr] = purchase.purchaseDate || purchase.createdAt;
      }
    });
    
    // Map courses with normalized field names and purchase dates
    const enrolledCourses = courses.map(course => {
      const courseId = course._id.toString();
      return {
        _id: courseId,
        title: course.courseTitle || "Untitled Course",
        thumbnailUrl: course.courseThumbnail || null,
        shortDescription: course.courseDescription || "",
        price: course.coursePrice || 0,
        level: course.courseLevel || "beginner",
        purchaseDate: purchaseDates[courseId] || null
      };
    });
    
    // Sort by purchase date (newest first)
    enrolledCourses.sort((a, b) => {
      if (!a.purchaseDate) return 1;
      if (!b.purchaseDate) return -1;
      return new Date(b.purchaseDate) - new Date(a.purchaseDate);
    });
    
    console.log("Processed enrolled courses:", enrolledCourses); // Debug log
    
    return NextResponse.json({
      enrolledCourses
    });
    
  } catch (error) {
    console.error('Error fetching enrolled courses:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
} 