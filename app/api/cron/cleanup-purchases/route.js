import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Purchase from '@/models/Purchase';

// This route is designed to be called by a cron job to clean up old pending purchases
export async function GET(request) {
  try {
    // Check for authorization header (you can add a simple API key check)
    const authHeader = request.headers.get('authorization');
    const apiKey = process.env.CRON_API_KEY;
    
    // If API key is set, verify it
    if (apiKey && (!authHeader || !authHeader.startsWith('Bearer ') || authHeader.slice(7) !== apiKey)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Calculate the time thresholds
    const oneHourAgo = new Date();
    oneHourAgo.setHours(oneHourAgo.getHours() - 1);
    
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    
    // Delete pending purchases older than 1 hour
    const pendingResult = await Purchase.deleteMany({
      status: 'pending',
      createdAt: { $lt: oneHourAgo }
    });
    
    // Delete failed purchases older than 1 day
    const failedResult = await Purchase.deleteMany({
      status: 'failed',
      createdAt: { $lt: oneDayAgo }
    });
    
    return NextResponse.json({
      success: true,
      deletedPending: pendingResult.deletedCount,
      deletedFailed: failedResult.deletedCount
    });
  } catch (error) {
    console.error('Error in scheduled cleanup:', error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
} 