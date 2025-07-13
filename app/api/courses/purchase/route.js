import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuth } from '@clerk/nextjs/server';
import Purchase from '@/models/Purchase';
import Course from '@/models/Course';
import User from '@/models/User';
import { inngest } from '@/lib/inngest';
import Stripe from 'stripe';

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request) {
  try {
    console.log("Purchase API route called");
    const { userId } = getAuth(request);
    console.log("User ID from Clerk:", userId);
    
    // Check authentication
    if (!userId) {
      console.log("No user ID found, returning 401");
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Connect to database
    await connectToDatabase();
    console.log("Connected to database");
    
    // Get request body
    const body = await request.json();
    const { courseId } = body;
    console.log("Course ID from request:", courseId);
    
    if (!courseId) {
      console.log("No course ID provided, returning 400");
      return NextResponse.json(
        { success: false, message: 'Course ID is required' },
        { status: 400 }
      );
    }
    
    // Find the course
    const course = await Course.findById(courseId);
    if (!course) {
      console.log(`Course not found with ID: ${courseId}`);
      return NextResponse.json(
        { success: false, message: 'Course not found' },
        { status: 404 }
      );
    }
    console.log(`Course found: ${course._id}, ${course.courseTitle}`);
    
    // Find the user
    const user = await User.findOne({ _id: userId });
    if (!user) {
      console.log(`User not found with _id: ${userId}`);
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }
    console.log(`User found: ${user._id}, ${user.name}`);
    
    // Check if user already purchased this course (only completed purchases)
    const existingCompletedPurchase = await Purchase.findOne({
      user: userId,
      course: course._id,
      status: 'completed'
    });
    
    if (existingCompletedPurchase) {
      console.log("User already purchased this course");
      return NextResponse.json(
        { success: false, message: 'You have already purchased this course' },
        { status: 400 }
      );
    }
    
    // Check for existing pending purchases and delete them
    const existingPendingPurchases = await Purchase.find({
      user: userId,
      course: course._id,
      status: 'pending'
    });
    
    if (existingPendingPurchases.length > 0) {
      console.log(`Found ${existingPendingPurchases.length} pending purchases. Deleting them.`);
      await Purchase.deleteMany({
        user: userId,
        course: course._id,
        status: 'pending'
      });
    }
    
    // Calculate amount (use discounted price if available)
    const originalPrice = course.coursePrice || 0;
    const discount = course.discount || 0;
    const amount = originalPrice - (originalPrice * discount / 100);
    console.log(`Price calculation: Original: ${originalPrice}, Discount: ${discount}%, Final: ${amount}`);
    
    // Create purchase record
    const purchase = await Purchase.create({
      user: userId, // Use the Clerk userId directly
      course: course._id,
      amount,
      paymentMethod: 'stripe', // Assuming Stripe is used
      paymentId: `temp_${Date.now()}`, // This will be replaced with actual payment ID after payment
      status: 'pending',
      purchaseDate: new Date()
    });
    console.log(`Purchase record created: ${purchase._id}`);
    
    // Get the app URL from environment variables or use a default
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    console.log(`Using app URL: ${appUrl}`);
    
    try {
      // Create Stripe checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'inr',
              product_data: {
                name: course.courseTitle,
                description: `Enrollment for ${course.courseTitle}`,
                images: course.courseThumbnail ? [course.courseThumbnail] : [],
              },
              unit_amount: Math.round(amount * 100), // Convert to smallest currency unit (paise)
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${appUrl}/my-enrollments?success=true`,
        cancel_url: `${appUrl}/courses/${courseId}?canceled=true`,
        metadata: {
          purchaseId: purchase._id.toString(),
          courseId: courseId,
          clerkId: userId,
        },
        customer_email: user.email,
      });
      console.log(`Stripe session created: ${session.id}`);
      
      // Send event to Inngest
      try {
        await inngest.send({
          name: 'order/placed',
          data: {
            orderId: purchase._id.toString(),
            orderData: purchase.toObject()
          }
        });
        console.log("Inngest event sent");
      } catch (inngestError) {
        console.error('Error sending event to Inngest:', inngestError);
        // Continue processing even if Inngest fails
      }
      
      console.log(`Returning success with session URL: ${session.url}`);
      return NextResponse.json({
        success: true,
        message: 'Purchase initiated',
        purchaseId: purchase._id,
        session_url: session.url
      });
    } catch (stripeError) {
      console.error('Stripe error:', stripeError);
      return NextResponse.json(
        { success: false, message: `Stripe error: ${stripeError.message}` },
        { status: 500 }
      );
    }
    
  } catch (error) {
    console.error('Error processing purchase:', error);
    return NextResponse.json(
      { success: false, message: `Error processing purchase: ${error.message}` },
      { status: 500 }
    );
  }
} 