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
    
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    
    // Get courses created by this educator
    const courses = await Course.find({ educator: userId }).lean();
    
    // If no courses, return empty activities
    if (!courses || courses.length === 0) {
      return NextResponse.json({ activities: [] });
    }
    
    const courseIds = courses.map(course => course._id);
    
    // Get course map for faster lookups
    const courseMap = {};
    courses.forEach(course => {
      courseMap[course._id.toString()] = {
        id: course._id.toString(),
        title: course.courseTitle
      };
    });
    
    // Fetch recent enrollments (purchases)
    const recentPurchases = await Purchase.find({
      course: { $in: courseIds },
      status: 'completed'
    })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
    
    // Fetch recent completions
    const recentCompletions = await CourseProgress.find({
      courseId: { $in: courseIds.map(id => id.toString()) },
      completed: true
    })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean();
    
    // Combine activities
    const activities = [];
    
    // Collect all user IDs from purchases and completions
    const userIds = new Set();
    recentPurchases.forEach(purchase => {
      if (purchase.user) {
        userIds.add(purchase.user.toString());
      }
    });
    
    recentCompletions.forEach(progress => {
      if (progress.userId) {
        userIds.add(progress.userId.toString());
      }
    });
    
    // Fetch user data in batch
    const users = await User.find({
      _id: { $in: Array.from(userIds) }
    })
    .select('_id name email')
    .lean();
    
    // Create user map for faster lookups
    const userMap = {};
    users.forEach(user => {
      userMap[user._id.toString()] = {
        id: user._id.toString(),
        name: user.name || 'Anonymous',
        email: user.email || ''
      };
    });
    
    // Add enrollments
    recentPurchases.forEach(purchase => {
      const courseInfo = courseMap[purchase.course.toString()];
      const userInfo = userMap[purchase.user?.toString()];
      
      if (courseInfo && userInfo) {
        activities.push({
          id: `enrollment-${purchase._id.toString()}`,
          type: 'enrollment',
          courseId: courseInfo.id,
          courseTitle: courseInfo.title,
          studentId: userInfo.id,
          studentName: userInfo.name,
          date: purchase.createdAt
        });
      }
    });
    
    // Add completions
    recentCompletions.forEach(progress => {
      const courseInfo = courseMap[progress.courseId?.toString()];
      const userInfo = userMap[progress.userId?.toString()];
      
      if (courseInfo && userInfo) {
        activities.push({
          id: `completion-${progress._id.toString()}`,
          type: 'completion',
          courseId: courseInfo.id,
          courseTitle: courseInfo.title,
          studentId: userInfo.id,
          studentName: userInfo.name,
          date: progress.updatedAt
        });
      }
    });
    
    // Sort activities by date (newest first)
    activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Limit to requested amount
    const limitedActivities = activities.slice(0, limit);
    
    return NextResponse.json({ activities: limitedActivities });
  } catch (error) {
    console.error('Error fetching educator dashboard activity:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
} 