import { clerkClient } from '@clerk/express';
import User from '../models/User.js';

export const makeEducator = async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Update role in Clerk
        await clerkClient.users.updateUserMetadata(userId, {
            publicMetadata: { role: 'educator' },
        });

        // Update role in our database
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.role = 'educator';
        await user.save();

        res.json({
            success: true,
            message: 'User role updated to educator successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-enrolledCourses');
        res.json({
            success: true,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
