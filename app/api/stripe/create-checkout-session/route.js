import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import Stripe from 'stripe';
import { connectToDatabase } from '@/lib/mongodb';
import Course from '@/models/Course';
import User from '@/models/User';
import Purchase from '@/models/Purchase';

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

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
    const { courseId, courseTitle, price, purchaseId } = body;

    // Validate required fields
    if (!courseId || !courseTitle || !price || !purchaseId) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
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

    // Find the course
    const course = await Course.findById(courseId);
    if (!course) {
      return NextResponse.json(
        { success: false, message: 'Course not found' },
        { status: 404 }
      );
    }

    // Verify the purchase exists
    const purchase = await Purchase.findById(purchaseId);
    if (!purchase) {
      return NextResponse.json(
        { success: false, message: 'Purchase record not found' },
        { status: 404 }
      );
    }

    // Get the app URL from environment variables or use a default
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: courseTitle,
              description: `Enrollment for ${courseTitle}`,
              images: course.courseThumbnail ? [course.courseThumbnail] : [],
            },
            unit_amount: Math.round(price * 100), // Convert to smallest currency unit (paise)
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${appUrl}/courses/${courseId}?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/courses/${courseId}?canceled=true`,
      metadata: {
        courseId,
        purchaseId,
        userId: user._id.toString(),
        clerkId: userId,
      },
      customer_email: user.email,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      { success: false, message: 'Error creating checkout session' },
      { status: 500 }
    );
  }
} 