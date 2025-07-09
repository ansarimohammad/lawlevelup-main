/**
 * Client-safe version of the User model
 * This is used to prevent errors when importing the User model in client components
 */

import { createSafeModel } from '@/lib/mongodb-client';

// Create a safe version of the User model for client components
const User = createSafeModel('User');

export default User; 