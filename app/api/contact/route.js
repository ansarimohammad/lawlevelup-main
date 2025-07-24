import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import mongoose from 'mongoose';
import { getAuth } from '@clerk/nextjs/server';
import User from '@/models/User';

// Define a simple Contact schema for storing contact form submissions
const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  userId: {
    type: String,
    default: null
  },
  userRole: {
    type: String,
    enum: ['student', 'educator', 'admin', 'guest'],
    default: 'guest'
  },
  status: {
    type: String,
    default: 'new'
  },
  priority: {
    type: String,
    default: 'medium'
  },
  forwardedToAdmin: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Get Contact model (or create it if it doesn't exist)
// Using this approach to avoid model compilation errors
const Contact = mongoose.models.Contact || mongoose.model('Contact', contactSchema);

// Handle contact form submissions
export async function POST(request) {
  try {
    // Get contact data from request body
    const contactData = await request.json();
    
    // Get authenticated user if available
    const { userId } = getAuth(request);
    
    // Validate required fields
    if (!contactData.name || !contactData.email || !contactData.subject || !contactData.message) {
      return NextResponse.json({ 
        success: false, 
        message: "Name, email, subject, and message are required" 
      }, { status: 400 });
    }
    
    // If userId is not provided in the contact data but we have it from auth
    if (!contactData.userId && userId) {
      contactData.userId = userId;
    }
    
    // If userId is available but userRole isn't, try to get it from database
    if (contactData.userId && !contactData.userRole) {
      try {
        await connectToDatabase();
        const user = await User.findById(contactData.userId);
        if (user) {
          contactData.userRole = user.role || 'student';
        }
      } catch (error) {
        console.error('Error fetching user role:', error);
        // Continue without the role if there's an error
      }
    }
    
    // Create a variable to track the message ID
    let savedContactId = null;
    let adminForwardSuccess = false;
    
    // Try to forward the data to the admin panel API first
    try {
      const adminApiUrl = process.env.ADMIN_API_URL || 'http://localhost:3001';
      
      // Test with a GET request first to check if the server is reachable
      try {
        const testResponse = await fetch(`${adminApiUrl}/api`, {
          method: 'GET',
          signal: AbortSignal.timeout(2000) // 2 second timeout
        });
        console.log(`Admin API reachability test: ${testResponse.status}`);
      } catch (testError) {
        console.warn('Admin API reachability test failed:', testError.message);
        // Continue anyway
      }
      
      const response = await fetch(`${adminApiUrl}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
        // Add timeout to prevent long waiting
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      
      // Check if response is ok before trying to parse JSON
      if (!response.ok) {
        throw new Error(`Admin API responded with status: ${response.status}`);
      }
      
      // Try to parse response as JSON
      let result;
      const responseText = await response.text();
      if (responseText) {
        try {
          result = JSON.parse(responseText);
        } catch (parseError) {
          console.error('Error parsing admin API response:', parseError);
          throw new Error('Invalid response from admin API');
        }
      } else {
        throw new Error('Empty response from admin API');
      }
      
      console.log('Contact successfully forwarded to admin panel');
      adminForwardSuccess = true;
    } catch (adminApiError) {
      console.error('Failed to forward contact to admin panel:', adminApiError);
      // Continue even if admin API call fails - we'll save locally instead
      adminForwardSuccess = false;
    }
    
    // Only save locally if the admin panel forwarding failed
    if (!adminForwardSuccess) {
      try {
        // Connect to the database
        await connectToDatabase();
        
        // Store the contact data
        const newContact = new Contact({
          name: contactData.name,
          email: contactData.email,
          subject: contactData.subject,
          message: contactData.message,
          userId: contactData.userId || null,
          userRole: contactData.userRole || 'guest',
          status: 'new',
          priority: 'medium',
          forwardedToAdmin: false
        });
        
        const savedContact = await newContact.save();
        savedContactId = savedContact._id;
        console.log('Contact stored locally as backup');
      } catch (dbError) {
        console.error('Failed to store contact locally:', dbError);
        // Continue even if local storage fails
      }
    }
    
    // Return success response to the client
    return NextResponse.json({
      success: true,
      message: "Contact message submitted successfully",
      storedLocally: !adminForwardSuccess,
      contactId: savedContactId,
      userId: contactData.userId || null,
      userRole: contactData.userRole || 'guest'
    }, { status: 201 });
    
  } catch (error) {
    console.error("Error submitting contact message:", error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Failed to submit contact message" 
    }, { status: 500 });
  }
} 