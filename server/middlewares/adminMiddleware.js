import User from '../models/User.js';

export const protectAdmin = async (req, res, next) => {
    try {
        const userId = req.auth.userId;
        const user = await User.findById(userId);

        if (!user || user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Only administrators can perform this action.'
            });
        }

        next();
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
