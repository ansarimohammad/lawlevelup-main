import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import User from '@/models/User';
import Purchase from '@/models/Purchase';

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
    
    // Connect to database
    await connectToDatabase();
    
    // Get courses created by this educator
    const courses = await Course.find({ educator: userId }).lean();
    
    // If no courses, return zeros
    if (!courses || courses.length === 0) {
      return NextResponse.json({
        totalCourses: 0,
        totalStudents: 0,
        totalRevenue: 0,
        totalEnrollments: 0
      });
    }
    
    const courseIds = courses.map(course => course._id);
    
    // Count total enrolled students (unique)
    const uniqueStudents = new Set();
    courses.forEach(course => {
      if (course.enrolledStudents && Array.isArray(course.enrolledStudents)) {
        course.enrolledStudents.forEach(studentId => {
          uniqueStudents.add(studentId.toString());
        });
      }
    });
    
    // Count total enrollments (may include duplicates if a student is in multiple courses)
    let totalEnrollments = 0;
    courses.forEach(course => {
      if (course.enrolledStudents && Array.isArray(course.enrolledStudents)) {
        totalEnrollments += course.enrolledStudents.length;
      }
    });
    
    // Calculate total revenue
    const purchases = await Purchase.find({ 
      course: { $in: courseIds }, 
      status: 'completed' 
    }).lean();
    
    let totalRevenue = 0;
    purchases.forEach(purchase => {
      totalRevenue += purchase.amount || 0;
    });
    
    // Return dashboard stats
    return NextResponse.json({
      totalCourses: courses.length,
      totalStudents: uniqueStudents.size,
      totalRevenue,
      totalEnrollments
    });
  } catch (error) {
    console.error('Error fetching educator dashboard stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
} 