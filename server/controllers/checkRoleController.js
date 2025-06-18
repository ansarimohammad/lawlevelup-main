import User from '../models/User.js';

export const checkUserRole = async (req, res) => {
    try {
        const userId = req.auth.userId;
        const user = await User.findById(userId);
        
        if (!user) {
            return res.json({ 
                success: false, 
                message: 'User not found',
                userId,
                metadata: req.auth
            });
        }

        res.json({ 
            success: true, 
            role: user.role,
            userId,
            metadata: req.auth,
            user
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message,
            userId: req.auth?.userId,
            metadata: req.auth
        });
    }
};
