import { Inngest } from 'inngest';
import { syncClerkUser, deleteClerkUser } from './syncClerk';
import { processOrderPlaced } from './orderProcessing';

// Create a client
export const inngest = new Inngest({ 
  id: 'lawlevelup-main', 
  name: 'LawLevelUp main' 
});

// Define the function that syncs Clerk user data with our DB
export const syncClerkUserFunction = inngest.createFunction(
  { id: 'sync-clerk-user', name: 'Sync Clerk User' },
  { event: 'clerk/user.sync' },
  async ({ event, step }) => {
    const { userId, userData } = event.data;

    // Log the start of user sync
    await step.log(`Starting to sync user ${userId}`);

    // Sync user data with our database
    const user = await step.run('Sync user with MongoDB', async () => {
      return await syncClerkUser(userData);
    });

    return { userId, synced: !!user };
  }
);

// Define the function that deletes a user when they're deleted from Clerk
export const deleteClerkUserFunction = inngest.createFunction(
  { id: 'delete-clerk-user', name: 'Delete Clerk User' },
  { event: 'clerk/user.delete' },
  async ({ event, step }) => {
    const { userId } = event.data;

    // Log the start of user deletion
    await step.log(`Starting to delete user ${userId}`);

    // Delete the user from our database
    const deleted = await step.run('Delete user from MongoDB', async () => {
      return await deleteClerkUser(userId);
    });

    return { userId, deleted };
  }
);

// Define the function that processes an order when it's placed
export const orderPlacedFunction = inngest.createFunction(
  { id: 'process-order-placed', name: 'Process Order Placed' },
  { event: 'order/placed' },
  async ({ event, step }) => {
    const { orderId, orderData } = event.data;

    // Log the start of order processing
    await step.log(`Starting to process order ${orderId}`);

    // Process the order
    const result = await step.run('Process order in MongoDB', async () => {
      return await processOrderPlaced(orderData);
    });

    return { orderId, processed: !!result };
  }
);

// Define the function that handles user updates (not from Clerk)
export const userUpdatedFunction = inngest.createFunction(
  { id: 'process-user-update', name: 'Process User Update' },
  { event: 'user/updated' },
  async ({ event, step }) => {
    const { userId, userData, updateType } = event.data;

    // Log the start of user update processing
    await step.log(`Processing user update for ${userId}, type: ${updateType}`);

    // Additional processing can be added here if needed
    // For example, sending notifications, updating related records, etc.

    return { userId, updateType, processed: true };
  }
); 