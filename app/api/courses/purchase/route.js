import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import Purchase from '@/models/Purchase';
import Course from '@/models/Course';
import Setting from '@/models/Setting';
import { connectToDatabase } from '@/lib/mongodb';
import Stripe from 'stripe';

export async function POST(request) {
  try {
    const { userId } = getAuth(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    
    // Get the course ID from the request
    const { courseId } = await request.json();
    
    if (!courseId) {
      return NextResponse.json(
        { success: false, message: 'Course ID is required' },
        { status: 400 }
      );
    }
    
    // Fetch the course details
    const course = await Course.findById(courseId);
    
    if (!course) {
      return NextResponse.json(
        { success: false, message: 'Course not found' },
        { status: 404 }
      );
    }
    
    // Fetch GST settings
    const gstSettings = await Setting.getGSTSettings();
    const gstEnabled = gstSettings?.gst_enabled || false;
    const gstRate = gstSettings?.gst_rate || 0.18;
    const gstinNumber = gstSettings?.company_gstin || '';
    
    // Calculate course price with any discount
    const originalPrice = course.coursePrice || 0;
    const discount = course.discount || 0;
    const baseAmount = originalPrice - (originalPrice * discount / 100);
    
    // Calculate GST amount if enabled
    const gstAmount = gstEnabled ? baseAmount * gstRate : 0;
    
    // Calculate total amount
    const totalAmount = baseAmount + gstAmount;
    
    // Check if user already purchased this course (completed purchases)
    const existingCompletedPurchase = await Purchase.findOne({
      user: userId,
      course: courseId,
      status: 'completed'
    });
    
    if (existingCompletedPurchase) {
      return NextResponse.json(
        { success: false, message: 'You have already purchased this course' },
        { status: 400 }
      );
    }

    // Configure Stripe
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    
    // Ensure we have a valid Stripe key
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('Missing Stripe secret key');
    }
    
    // Check for existing pending purchases and delete them
    const existingPendingPurchases = await Purchase.find({
      user: userId,
      course: courseId,
      status: 'pending'
    });
    
    if (existingPendingPurchases.length > 0) {
      await Purchase.deleteMany({
        user: userId,
        course: courseId,
        status: 'pending'
      });
    }
    
    // Prepare success and cancel URLs
    const successUrl = `${request.headers.get('origin')}/courses/${courseId}?success=true`;
    const cancelUrl = `${request.headers.get('origin')}/courses/${courseId}?canceled=true`;
    
    // Create purchase record
    const purchase = await Purchase.create({
      user: userId,
      course: courseId,
      amount: totalAmount,
      baseAmount: baseAmount,
      gstAmount: gstAmount,
      gstRate: gstRate,
      gstEnabled: gstEnabled,
      gstinNumber: gstinNumber,
      paymentMethod: 'stripe',
      paymentId: 'pending',
      purchaseDate: new Date()
    });
    
    // Create line items for Stripe with breakdown if GST is enabled
    const lineItems = [];
    
    // Add course as the main item
    lineItems.push({
      price_data: {
        currency: 'inr',
        product_data: {
          name: course.courseTitle,
          description: `Enrollment for ${course.courseTitle}`
        },
        unit_amount: Math.round(baseAmount * 100) // Convert to cents/paisa
      },
      quantity: 1,
    });
    
    // Add GST as a separate line item if enabled
    if (gstEnabled && gstAmount > 0) {
      lineItems.push({
        price_data: {
          currency: 'inr',
          product_data: {
            name: 'GST',
            description: `GST (${gstRate * 100}%) for ${course.courseTitle}`
          },
          unit_amount: Math.round(gstAmount * 100) // Convert to cents/paisa
        },
        quantity: 1,
      });
    }
    
    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: request.headers.get('email') || undefined,
      metadata: {
        courseId: courseId,
        userId: userId,
        purchaseId: purchase._id.toString(),
      },
      payment_intent_data: {
        metadata: {
          courseId: courseId,
          userId: userId,
          purchaseId: purchase._id.toString(),
        },
      },
    });
    
    return NextResponse.json({
      success: true,
      sessionId: session.id,
      checkoutUrl: session.url,
      orderId: purchase._id.toString(),
      orderData: purchase.toObject(),
      priceBreakdown: {
        baseAmount,
        gstAmount,
        totalAmount,
        gstRate: gstRate * 100, // Convert to percentage
        gstEnabled
      }
    });
    
  } catch (error) {
    console.error('Error processing purchase:', error);
    return NextResponse.json(
      { success: false, message: `Error processing purchase: ${error.message}` },
      { status: 500 }
    );
  }
} 