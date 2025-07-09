import { Webhook } from 'svix';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';
import { clerkClient } from '@clerk/clerk-sdk-node';

// This is the webhook handler for Clerk events
export async function POST(request) {
  // Get the headers directly from the request object (no async needed)
  const headerPayload = request.headers;
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  // If there are no headers, return an error
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error: Missing svix headers', { status: 400 });
  }

  // Get the body of the request
  const payload = await request.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your webhook secret
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
  
  if (!webhookSecret) {
    console.error('CLERK_WEBHOOK_SECRET is missing in environment variables');
    return new Response('Error: Missing webhook secret', { status: 500 });
  }

  // Create a new Webhook instance with your secret
  const webhook = new Webhook(webhookSecret);

  let event;
  try {
    // Verify the webhook payload
    event = webhook.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    });
  } catch (error) {
    console.error('Error verifying webhook:', error);
    return new Response('Error verifying webhook', { status: 400 });
  }

  // Get the event type
  const eventType = event.type;
  console.log(`Processing Clerk webhook event: ${eventType}`);

  // Connect to MongoDB
  await connectToDatabase();

  // Handle user creation
  if (eventType === 'user.created') {
    const { id, email_addresses, first_name, last_name, image_url } = event.data;
    const email = email_addresses[0]?.email_address;
    console.log(`User created event for: ${id}, email: ${email}`);
    
    try {
      // Check if user already exists
      const existingUser = await User.findById(id);

      if (!existingUser) {
        // Create a new user in MongoDB
        const newUser = {
          _id: id,
          name: `${first_name || ''} ${last_name || ''}`.trim() || email.split('@')[0],
          email: email || `user-${id}@placeholder.com`,
          imageUrl: image_url || 'https://www.gravatar.com/avatar/?d=mp',
          cartItems: {},
          role: "user" // Single string role
        };

        const createdUser = await User.create(newUser);
        console.log(`User created in MongoDB with role: ${createdUser.role}`);

        try {
          // Update Clerk user's publicMetadata with the role
          console.log(`Attempting to update Clerk user ${id} with role: "user"`);
          const updatedUser = await clerkClient.users.updateUser(id, {
            publicMetadata: { role: "user" }
          });
          console.log(`Clerk user updated successfully:`, updatedUser.publicMetadata);
        } catch (clerkError) {
          console.error('Error updating Clerk publicMetadata:', clerkError);
          // Continue anyway as the MongoDB user was created successfully
        }
      } else {
        console.log(`User already exists in MongoDB: ${id}`);
      }
    } catch (error) {
      console.error('Error creating user in MongoDB:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
  }

  // Handle user update
  if (eventType === 'user.updated') {
    const { id, email_addresses, first_name, last_name, image_url, public_metadata } = event.data;
    const email = email_addresses[0]?.email_address;
    console.log(`User updated event for: ${id}, current metadata:`, public_metadata);
    
    try {
      // Check if user exists
      const existingUser = await User.findById(id);

      if (existingUser) {
        console.log(`Existing user found in MongoDB with role: ${existingUser.role}`);
        
        // Update the user in MongoDB
        const updateData = {
          name: `${first_name || ''} ${last_name || ''}`.trim() || existingUser.name,
          email: email || existingUser.email,
          imageUrl: image_url || existingUser.imageUrl
        };

        // If role doesn't exist in publicMetadata but exists in MongoDB, update Clerk
        if (!public_metadata?.role && existingUser.role) {
          try {
            console.log(`Updating Clerk with MongoDB role: ${existingUser.role}`);
            await clerkClient.users.updateUser(id, {
              publicMetadata: { 
                ...(public_metadata || {}), 
                role: existingUser.role 
              }
            });
          } catch (clerkError) {
            console.error('Error updating Clerk with MongoDB role:', clerkError);
          }
        } 
        // If role exists in publicMetadata, sync it to MongoDB
        else if (public_metadata?.role) {
          console.log(`Updating MongoDB with Clerk role: ${public_metadata.role}`);
          updateData.role = public_metadata.role;
        }
        // If neither has role, set default "user" role
        else if (!existingUser.role) {
          console.log(`Setting default user role in both systems`);
          updateData.role = "user";
          try {
            await clerkClient.users.updateUser(id, {
              publicMetadata: { 
                ...(public_metadata || {}), 
                role: "user" 
              }
            });
          } catch (clerkError) {
            console.error('Error setting default role in Clerk:', clerkError);
          }
        }

        const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true });
        console.log(`User updated in MongoDB with role: ${updatedUser.role}`);
      } else {
        console.log(`User not found in MongoDB: ${id}, creating new user`);
        // Create a new user with role
        const newUser = {
          _id: id,
          name: `${first_name || ''} ${last_name || ''}`.trim() || email.split('@')[0],
          email: email || `user-${id}@placeholder.com`,
          imageUrl: image_url || 'https://www.gravatar.com/avatar/?d=mp',
          cartItems: {},
          role: public_metadata?.role || "user"
        };
        
        const createdUser = await User.create(newUser);
        console.log(`User created in MongoDB with role: ${createdUser.role}`);
        
        // If Clerk doesn't have role, update it
        if (!public_metadata?.role) {
          try {
            console.log(`Setting default user role in Clerk`);
            await clerkClient.users.updateUser(id, {
              publicMetadata: { 
                ...(public_metadata || {}), 
                role: "user" 
              }
            });
          } catch (clerkError) {
            console.error('Error setting role in Clerk for new user:', clerkError);
          }
        }
      }
    } catch (error) {
      console.error('Error updating user in MongoDB:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
  }

  // Handle user deletion
  if (eventType === 'user.deleted') {
    const { id } = event.data;
    console.log(`User deleted event for: ${id}`);
    
    try {
      await User.findByIdAndDelete(id);
      console.log(`User deleted from MongoDB: ${id}`);
    } catch (error) {
      console.error('Error deleting user from MongoDB:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ success: true });
}
