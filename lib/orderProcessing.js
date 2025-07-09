import { connectToDatabase } from './mongodb';
import Purchase from '@/models/Purchase';
import User from '@/models/User';
import Course from '@/models/Course';

/**
 * Processes an order when it's placed
 * Updates related records and performs any necessary follow-up actions
 */
export const processOrderPlaced = async (orderData) => {
  try {
    await connectToDatabase();

    if (!orderData) return null;

    const { 
      _id: purchaseId,
      user: userId,
      course: courseId,
      amount,
      paymentMethod,
      paymentId
    } = orderData;

    // Validate the purchase exists
    const purchase = await Purchase.findById(purchaseId);
    if (!purchase) {
      console.error(`Purchase ${purchaseId} not found`);
      return null;
    }

    // Update user's enrolled courses if not already enrolled
    const user = await User.findById(userId);
    if (!user) {
      console.error(`User ${userId} not found`);
      return null;
    }

    // Get the course
    const course = await Course.findById(courseId);
    if (!course) {
      console.error(`Course ${courseId} not found`);
      return null;
    }

    // Update course enrollment count
    if (!course.enrolledStudents.includes(userId)) {
      course.enrolledStudents.push(userId);
      await course.save();
    }

    // Additional processing can be done here:
    // - Send welcome email to student
    // - Notify educator about new enrollment
    // - Update analytics
    // - etc.

    console.log(`Successfully processed purchase ${purchaseId} for course ${course.courseTitle}`);
    
    return purchase;
  } catch (error) {
    console.error('Error processing order:', error);
    throw error;
  }
}; 