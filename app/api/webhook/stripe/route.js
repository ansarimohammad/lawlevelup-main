import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { connectToDatabase } from '@/lib/mongodb';
import Purchase from '@/models/Purchase';
import Course from '@/models/Course';
import User from '@/models/User';
import { inngest } from '@/lib/inngest';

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
      console.error(`⚠️ Webhook signature verification failed: ${err.message}`);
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
        
        const { purchaseId, courseId, clerkId } = session.data[0].metadata;
        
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
        const user = await User.findOne({ _id: clerkId });
        const course = await Course.findById(courseId);
        
        if (!user || !course) {
          console.error(`User or course not found: User=${userId}, Course=${courseId}`);
          return NextResponse.json(
            { success: false, message: 'User or course not found' },
            { status: 404 }
          );
        }
        
        // Update the purchase record
        purchase.paymentId = paymentIntentId;
        purchase.status = 'completed';
        purchase.paymentDate = new Date();
        await purchase.save();
        
        // Add the user to the course's enrolled students
        if (!course.enrolledStudents.includes(clerkId)) {
          course.enrolledStudents.push(clerkId);
          await course.save();
        }
        
        // Add the course to the user's enrollments
        if (!user.enrolledCourses.includes(courseId)) {
          user.enrolledCourses.push(courseId);
          await user.save();
        }
        
        // Send event to Inngest (if you're using it)
        try {
          await inngest.send({
            name: 'order/completed',
            data: {
              orderId: purchase._id.toString(),
              orderData: purchase.toObject(),
              paymentIntent: paymentIntentId,
            }
          });
        } catch (inngestError) {
          console.error('Error sending event to Inngest:', inngestError);
          // Continue processing even if Inngest fails
        }
        
        console.log(`Payment for purchase ${purchaseId} completed successfully`);
        break;
      }
      
      case 'payment_intent.payment_failed': {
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
        
        const { purchaseId } = session.data[0].metadata;
        
        // Find the purchase record
        const purchase = await Purchase.findById(purchaseId);
        
        if (!purchase) {
          console.error(`Purchase record not found: ${purchaseId}`);
          return NextResponse.json(
            { success: false, message: 'Purchase record not found' },
            { status: 404 }
          );
        }
        
        // Update the purchase record
        purchase.status = 'failed';
        await purchase.save();
        
        console.log(`Payment for purchase ${purchaseId} failed`);
        break;
      }
      
      case 'checkout.session.expired': {
        const session = event.data.object;
        
        // Connect to database
        await connectToDatabase();
        
        const { purchaseId } = session.metadata;
        
        if (!purchaseId) {
          console.error('No purchase ID in session metadata');
          return NextResponse.json(
            { success: false, message: 'No purchase ID in session metadata' },
            { status: 400 }
          );
        }
        
        // Find and delete the purchase record
        await Purchase.findByIdAndDelete(purchaseId);
        
        console.log(`Deleted expired purchase ${purchaseId}`);
        break;
      }
      
      default:
        console.log(`Unhandled event type ${event.type}`);
    }
    
    // Return a success response
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { success: false, message: 'Error processing webhook' },
      { status: 500 }
    );
  }
} 