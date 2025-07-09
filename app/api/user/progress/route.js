import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import CourseProgress from '@/models/CourseProgress';
import Course from '@/models/Course';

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
    
    // Parse course ID from query
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');
    
    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Find the progress record
    const progressRecord = await CourseProgress.findOne({
      userId,
      courseId
    }).lean();
    
    // If no progress record exists, return empty progress
    if (!progressRecord) {
      return NextResponse.json({
        progress: {
          lectureCompleted: [],
          completed: false,
          percentage: 0
        }
      });
    }
    
    // Get the course to calculate percentage
    const course = await Course.findById(courseId).lean();
    let percentage = 0;
    
    if (course) {
      // Calculate total lectures
      let totalLectures = 0;
      if (course.courseContent && Array.isArray(course.courseContent)) {
        course.courseContent.forEach(chapter => {
          if (chapter.chapterContent && Array.isArray(chapter.chapterContent)) {
            totalLectures += chapter.chapterContent.length;
          }
        });
      }
      
      // Calculate percentage
      if (totalLectures > 0 && progressRecord.lectureCompleted) {
        percentage = Math.round((progressRecord.lectureCompleted.length / totalLectures) * 100);
      }
    }
    
    // Return the progress data with calculated percentage
    return NextResponse.json({
      progress: {
        lectureCompleted: progressRecord.lectureCompleted || [],
        completed: progressRecord.completed || false,
        percentage: percentage,
        updatedAt: progressRecord.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Error fetching course progress:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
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
    
    // Get request body
    const body = await request.json();
    const { courseId, lectureId, isCompleted } = body;
    
    if (!courseId || !lectureId) {
      return NextResponse.json(
        { error: 'Course ID and Lecture ID are required' },
        { status: 400 }
      );
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Find or create progress record
    let progressRecord = await CourseProgress.findOne({
      userId,
      courseId
    });
    
    if (!progressRecord) {
      progressRecord = new CourseProgress({
        userId,
        courseId,
        lectureCompleted: [],
        completed: false
      });
    }
    
    // Initialize lectureCompleted as array if not already
    if (!progressRecord.lectureCompleted) {
      progressRecord.lectureCompleted = [];
    }
    
    // Update lecture completed status
    if (isCompleted) {
      // Add lecture ID if not already in the array
      if (!progressRecord.lectureCompleted.includes(lectureId)) {
        progressRecord.lectureCompleted.push(lectureId);
      }
    } else {
      // Remove lecture ID from the array
      progressRecord.lectureCompleted = progressRecord.lectureCompleted.filter(
        id => id !== lectureId
      );
    }
    
    // Get the course to determine completion status
    const course = await Course.findById(courseId).lean();
    let totalLectures = 0;
    let percentage = 0;
    
    if (course) {
      // Calculate total lectures
      if (course.courseContent && Array.isArray(course.courseContent)) {
        course.courseContent.forEach(chapter => {
          if (chapter.chapterContent && Array.isArray(chapter.chapterContent)) {
            totalLectures += chapter.chapterContent.length;
          }
        });
      }
      
      // Calculate percentage
      if (totalLectures > 0) {
        percentage = Math.round((progressRecord.lectureCompleted.length / totalLectures) * 100);
      }
      
      // Mark course as completed if all lectures are completed
      progressRecord.completed = (totalLectures > 0 && 
        progressRecord.lectureCompleted.length === totalLectures);
    }
    
    // Save the record
    await progressRecord.save();
    
    // Return the updated progress
    return NextResponse.json({
      success: true,
      progress: {
        lectureCompleted: progressRecord.lectureCompleted,
        completed: progressRecord.completed,
        percentage: percentage,
        updatedAt: progressRecord.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Error updating course progress:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 