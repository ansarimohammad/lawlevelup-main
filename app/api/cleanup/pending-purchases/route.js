import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Purchase from '@/models/Purchase';

// This route will clean up pending purchases that are older than a certain time
export async function GET(request) {
  try {
    // Connect to database
    await connectToDatabase();
    
    // Calculate the time threshold (e.g., 1 hour ago)
    const oneHourAgo = new Date();
    oneHourAgo.setHours(oneHourAgo.getHours() - 1);
    
    // Find and delete old pending purchases
    const result = await Purchase.deleteMany({
      status: 'pending',
      createdAt: { $lt: oneHourAgo }
    });
    
    return NextResponse.json({
      success: true,
      message: `Cleaned up ${result.deletedCount} old pending purchases`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error cleaning up pending purchases:', error);
    return NextResponse.json(
      { success: false, message: `Error: ${error.message}` },
      { status: 500 }
    );
  }
} 