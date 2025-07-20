import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import User from '@/models/User';
import Purchase from '@/models/Purchase';
import CourseProgress from '@/models/CourseProgress';
import mongoose from 'mongoose';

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
    
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');
    
    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' }, 
        { status: 400 }
      );
    }
    
    // Validate MongoDB ID format
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return NextResponse.json(
        { error: 'Invalid course ID format' }, 
        { status: 400 }
      );
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Fetch the course details
    const course = await Course.findById(courseId).lean();
    
    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' }, 
        { status: 404 }
      );
    }
    
    // Verify this course belongs to the current educator
    if (course.educator !== userId) {
      return NextResponse.json(
        { error: 'You do not have permission to access this course' }, 
        { status: 403 }
      );
    }
    
    // Fetch enrolled students
    let enrolledStudents = [];
    if (course.enrolledStudents && Array.isArray(course.enrolledStudents) && course.enrolledStudents.length > 0) {
      // Get unique student IDs
      const studentIds = [...course.enrolledStudents];
      
      // Fetch student details from User collection
      const students = await User.find({
        _id: { $in: studentIds }
      })
      .select('_id name email imageUrl')
      .lean();
      
      enrolledStudents = students.map(student => ({
        id: student._id,
        name: student.name || 'Unknown User',
        email: student.email || 'No email provided',
        imageUrl: student.imageUrl || null
      }));
    }
    
    // Fetch purchases for this course
    const purchases = await Purchase.find({
      course: courseId,
      status: 'completed'
    })
    .sort({ createdAt: -1 })
    .lean();
    
    // Fetch course progress
    const progresses = await CourseProgress.find({
      courseId: courseId
    }).lean();
    
    // Calculate overall progress statistics
    let totalProgress = 0;
    let completedCount = 0;
    
    progresses.forEach(progress => {
      if (progress.completed) {
        completedCount++;
      }
      
      // Calculate percentage based on lectures completed
      if (progress.lectureCompleted && Array.isArray(progress.lectureCompleted)) {
        let totalLectures = 0;
        if (course.courseContent && Array.isArray(course.courseContent)) {
          course.courseContent.forEach(chapter => {
            if (chapter.chapterContent && Array.isArray(chapter.chapterContent)) {
              totalLectures += chapter.chapterContent.length;
            }
          });
        }
        
        if (totalLectures > 0) {
          const percentage = Math.round((progress.lectureCompleted.length / totalLectures) * 100);
          totalProgress += percentage;
        }
      }
    });
    
    const averageProgress = progresses.length > 0 ? Math.round(totalProgress / progresses.length) : 0;
    
    // Return the compiled data
    return NextResponse.json({
      course: {
        _id: course._id,
        courseTitle: course.courseTitle,
        courseDescription: course.courseDescription,
        coursePrice: course.coursePrice,
        discount: course.discount || 0,
        isPublished: course.isPublished || false,
        courseThumbnail: course.courseThumbnail,
        courseCategory: course.courseCategory || 'law',
        courseLevel: course.courseLevel || 'beginner',
        courseContent: course.courseContent || [],
        educator: course.educator,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt
      },
      enrollmentStats: {
        totalEnrolled: enrolledStudents.length,
        enrolledStudents: enrolledStudents,
        purchases: purchases.map(purchase => ({
          _id: purchase._id,
          userId: purchase.userId || purchase.user,
          amount: purchase.amount,
          status: purchase.status,
          createdAt: purchase.createdAt
        })),
        progress: {
          averageProgress,
          completedCount,
          totalStudentsWithProgress: progresses.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching course details:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
} 