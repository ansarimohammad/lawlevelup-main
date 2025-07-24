import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { connectToDatabase } from '@/lib/mongodb';
import Purchase from '@/models/Purchase';
import Course from '@/models/Course';
import User from '@/models/User-client';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    let event;

    // Verify the event came from Stripe
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        webhookSecret
      );
    } catch (err) {
      console.error(`Webhook signature verification failed: ${err.message}`);
      return NextResponse.json(
        { success: false, message: 'Webhook signature verification failed' },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        const paymentIntentId = paymentIntent.id;
        
        // Connect to database
        await connectToDatabase();
        
        // Getting Session Metadata
        const session = await stripe.checkout.sessions.list({
          payment_intent: paymentIntentId,
        });
        
        if (!session.data || session.data.length === 0) {
          console.error(`No session found for payment intent: ${paymentIntentId}`);
          return NextResponse.json(
            { success: false, message: 'No session found for payment intent' },
            { status: 404 }
          );
        }
        
        const metadata = session.data[0].metadata;
        const { purchaseId, courseId, userId } = metadata;
        
        console.log('Webhook processing payment for:', {
          paymentIntentId,
          purchaseId,
          courseId,
          userId
        });
        
        // Find the purchase record
        const purchase = await Purchase.findById(purchaseId);
        
        if (!purchase) {
          console.error(`Purchase record not found: ${purchaseId}`);
          return NextResponse.json(
            { success: false, message: 'Purchase record not found' },
            { status: 404 }
          );
        }
        
        // Find the user and course
        const user = await User.findOne({ userId });
        const course = await Course.findById(courseId);
        
        if (!course) {
          console.error(`Course not found: Course=${courseId}`);
          return NextResponse.json(
            { success: false, message: 'Course not found' },
            { status: 404 }
          );
        }
        
        // Update the purchase record
        purchase.paymentId = paymentIntentId;
        purchase.status = 'completed';
        purchase.paymentDate = new Date();
        await purchase.save();
        
        // Add the course to the user's enrollments (if user exists in our DB)
        if (user && !user.enrolledCourses.includes(courseId)) {
          user.enrolledCourses.push(courseId);
          await user.save();
        }
        
        // Add the user to the course's enrolled students
        if (!course.enrolledStudents.includes(userId)) {
          course.enrolledStudents.push(userId);
          await course.save();
        }
        
        return NextResponse.json({ success: true, message: 'Payment processed successfully' });
      }
      
      case 'checkout.session.completed': {
        // Optional: Handle checkout session completed event
        return NextResponse.json({ success: true, message: 'Checkout session completed' });
      }
      
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        
        // Connect to database
        await connectToDatabase();
        
        // Getting Session Metadata
        const session = await stripe.checkout.sessions.list({
          payment_intent: paymentIntent.id,
        });
        
        if (session.data && session.data.length > 0) {
          const { purchaseId } = session.data[0].metadata;
          
          // Find and update the purchase record
          const purchase = await Purchase.findById(purchaseId);
          if (purchase) {
            purchase.status = 'failed';
            await purchase.save();
          }
        }
        
        return NextResponse.json({ success: true, message: 'Payment failure recorded' });
      }
      
      default:
        // Unhandled event
        console.log(`Unhandled event type: ${event.type}`);
        return NextResponse.json({ success: true, message: 'Received unhandled event' });
    }
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { success: false, message: 'Error processing webhook' },
      { status: 500 }
    );
  }
} 