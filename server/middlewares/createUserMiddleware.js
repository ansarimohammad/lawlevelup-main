import { clerkClient } from '@clerk/express';
import User from '../models/User.js';

export const ensureUserExists = async (req, res, next) => {
    try {
        const userId = req.auth.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }        // Get current user data from Clerk
        const clerkUser = await clerkClient.users.getUser(userId);
        let clerkRole = clerkUser.publicMetadata?.role;

        // If no role is set in Clerk, set it to 'student'
        if (!clerkRole) {
            await clerkClient.users.updateUserMetadata(userId, {
                publicMetadata: { role: 'student' },
            });
            clerkRole = 'student';
        }

        // Check if user exists in our database
        const existingUser = await User.findById(userId);
        
        if (!existingUser) {
            // If user doesn't exist, get their data from Clerk and create them
            const clerkUser = await clerkClient.users.getUser(userId);
              // Get role from Clerk metadata or default to student
            const userRole = clerkUser.publicMetadata?.role || 'student';
            
            // Create new user in our database
            await User.create({
                _id: userId,
                name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim(),
                email: clerkUser.emailAddresses[0].emailAddress,
                imageUrl: clerkUser.imageUrl,
                role: userRole
            });
        } else {
            // Update user role if it has changed in Clerk
            if (existingUser.role !== clerkRole) {
                existingUser.role = clerkRole;
                await existingUser.save();
            }
        }

        next();
    } catch (error) {
        console.error('Error in ensureUserExists middleware:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
