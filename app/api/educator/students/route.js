import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import User from '@/models/User';
import Purchase from '@/models/Purchase';
import CourseProgress from '@/models/CourseProgress';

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
    const courseIds = courses.map(course => course._id.toString());
    
    if (courseIds.length === 0) {
      return NextResponse.json({
        students: [],
        courses: []
      });
    }
    
    // Get a map of course IDs to course titles for faster lookups
    const courseMap = {};
    courses.forEach(course => {
      courseMap[course._id.toString()] = {
        id: course._id.toString(),
        title: course.courseTitle
      };
    });
    
    // Get enrolled students from the courses
    const enrolledStudentIds = new Set();
    courses.forEach(course => {
      if (course.enrolledStudents && Array.isArray(course.enrolledStudents)) {
        course.enrolledStudents.forEach(studentId => {
          enrolledStudentIds.add(studentId.toString());
        });
      }
    });
    
    // Get purchases for these courses
    const purchases = await Purchase.find({
      course: { $in: courseIds },
      status: 'completed'
    }).lean();
    
    // Add purchasers to the set of enrolled students
    purchases.forEach(purchase => {
      if (purchase.user) {
        enrolledStudentIds.add(purchase.user.toString());
      }
    });
    
    // Get progress data for all enrolled students
    const progresses = await CourseProgress.find({
      courseId: { $in: courseIds }
    }).lean();
    
    // Create a map of courseId-userId to progress for faster lookups
    const progressMap = {};
    progresses.forEach(progress => {
      const key = `${progress.courseId}-${progress.userId}`;
      
      // Calculate percentage
      let percentage = 0;
      if (progress.lectureCompleted && Array.isArray(progress.lectureCompleted)) {
        const course = courses.find(c => c._id.toString() === progress.courseId);
        if (course) {
          let totalLectures = 0;
          if (course.courseContent && Array.isArray(course.courseContent)) {
            course.courseContent.forEach(chapter => {
              if (chapter.chapterContent && Array.isArray(chapter.chapterContent)) {
                totalLectures += chapter.chapterContent.length;
              }
            });
          }
          
          if (totalLectures > 0) {
            percentage = Math.round((progress.lectureCompleted.length / totalLectures) * 100);
          }
        }
      }
      
      progressMap[key] = {
        completed: progress.completed || false,
        percentage: percentage
      };
    });
    
    // Get user data for enrolled students
    const studentIds = Array.from(enrolledStudentIds);
    
    // If no students are enrolled, return empty results
    if (studentIds.length === 0) {
      return NextResponse.json({
        students: [],
        courses: Object.values(courseMap)
      });
    }
    
    const students = await User.find({ _id: { $in: studentIds } })
      .select('_id name email imageUrl')
      .lean();
    
    // Format student data
    const formattedStudents = [];
    
    // Process students from purchases
    purchases.forEach(purchase => {
      const courseInfo = courseMap[purchase.course.toString()];
      const student = students.find(s => s._id.toString() === purchase.user.toString());
      
      if (courseInfo && student) {
        const progressKey = `${purchase.course.toString()}-${purchase.user.toString()}`;
        const progress = progressMap[progressKey] || { completed: false, percentage: 0 };
        
        // Avoid duplicates
        const existingEntry = formattedStudents.find(
          s => s.id === student._id.toString() && s.courseId === courseInfo.id
        );
        
        if (!existingEntry) {
          formattedStudents.push({
            id: student._id.toString(),
            name: student.name || 'Unknown User',
            email: student.email || 'No email provided',
            imageUrl: student.imageUrl || null,
            courseId: courseInfo.id,
            courseTitle: courseInfo.title,
            enrolledAt: purchase.createdAt,
            progress: progress.percentage,
            completed: progress.completed
          });
        }
      }
    });
    
    // Process students from course enrollments
    courses.forEach(course => {
      if (course.enrolledStudents && Array.isArray(course.enrolledStudents)) {
        course.enrolledStudents.forEach(studentId => {
          const student = students.find(s => s._id.toString() === studentId.toString());
          
          if (student) {
            // Check if this student is already added from purchases
            const existingEntry = formattedStudents.find(
              s => s.id === studentId.toString() && s.courseId === course._id.toString()
            );
            
            if (!existingEntry) {
              const progressKey = `${course._id.toString()}-${studentId.toString()}`;
              const progress = progressMap[progressKey] || { completed: false, percentage: 0 };
              
              formattedStudents.push({
                id: student._id.toString(),
                name: student.name || 'Unknown User',
                email: student.email || 'No email provided',
                imageUrl: student.imageUrl || null,
                courseId: course._id.toString(),
                courseTitle: course.courseTitle,
                enrolledAt: course.createdAt,
                progress: progress.percentage,
                completed: progress.completed
              });
            }
          }
        });
      }
    });
    
    // Return formatted data
    return NextResponse.json({
      students: formattedStudents,
      courses: Object.values(courseMap)
    });
  } catch (error) {
    console.error('Error fetching enrolled students:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
} 