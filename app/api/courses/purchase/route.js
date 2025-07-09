import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuth } from '@clerk/nextjs/server';
import Purchase from '@/models/Purchase';
import Course from '@/models/Course';
import User from '@/models/User';
import { inngest } from '@/lib/inngest';

export async function POST(request) {
  try {
    const { userId } = getAuth(request);
    
    // Check authentication
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Connect to database
    await connectToDatabase();
    
    // Get request body
    const body = await request.json();
    const { courseId } = body;
    
    if (!courseId) {
      return NextResponse.json(
        { success: false, message: 'Course ID is required' },
        { status: 400 }
      );
    }
    
    // Find the course
    const course = await Course.findById(courseId);
    if (!course) {
      return NextResponse.json(
        { success: false, message: 'Course not found' },
        { status: 404 }
      );
    }
    
    // Find the user
    const user = await User.findOne({ clerkId: userId });
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }
    
    // Check if user already purchased this course
    const existingPurchase = await Purchase.findOne({
      user: user._id,
      course: course._id
    });
    
    if (existingPurchase) {
      return NextResponse.json(
        { success: false, message: 'You have already purchased this course' },
        { status: 400 }
      );
    }
    
    // Calculate amount (use discounted price if available)
    const amount = course.discountedPrice || course.originalPrice || course.coursePrice;
    
    // Create purchase record
    const purchase = await Purchase.create({
      user: user._id,
      course: course._id,
      amount,
      paymentMethod: 'stripe', // Assuming Stripe is used
      paymentId: `temp_${Date.now()}`, // This would be replaced with actual payment ID after payment
      purchaseDate: new Date()
    });
    
    // Send event to Inngest
    await inngest.send({
      name: 'order/placed',
      data: {
        orderId: purchase._id.toString(),
        orderData: purchase.toObject()
      }
    });
    
    // Here you would typically redirect to a payment gateway
    // For this example, we'll just return success
    
    return NextResponse.json({
      success: true,
      message: 'Purchase initiated',
      purchaseId: purchase._id,
      // In a real implementation, you'd include payment URL or token here
    });
    
  } catch (error) {
    console.error('Error processing purchase:', error);
    return NextResponse.json(
      { success: false, message: 'Error processing purchase' },
      { status: 500 }
    );
  }
} 