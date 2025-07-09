/**
 * Client-side safe MongoDB utilities
 * This file provides safe alternatives to MongoDB operations for client components
 */

/**
 * Safe version of connectToDatabase for client components
 * This is a no-op function that returns a promise to avoid errors in client components
 */
export const connectToDatabase = async () => {
  console.warn('Attempted to connect to database from client component');
  return Promise.resolve();
};

/**
 * Creates a mock model that can be safely imported in client components
 * @param {string} modelName - The name of the model
 * @returns {Object} - A mock model that won't throw errors when imported
 */
export const createSafeModel = (modelName) => {
  return {
    findOne: () => Promise.resolve(null),
    find: () => Promise.resolve([]),
    findById: () => Promise.resolve(null),
    create: () => Promise.resolve(null),
    updateOne: () => Promise.resolve({ acknowledged: true, modifiedCount: 0 }),
    deleteOne: () => Promise.resolve({ acknowledged: true, deletedCount: 0 }),
    // Add other common methods as needed
  };
};

/**
 * Safe version of mongoose.model for client components
 */
export const safeModel = (name, schema) => {
  if (typeof window !== 'undefined') {
    console.warn(`Attempted to access mongoose model ${name} from client component`);
    return createSafeModel(name);
  }
  
  // This code should never run on the client
  throw new Error('This code should not be executed on the client');
}; 