import express from 'express';
import { protectAdmin } from '../middlewares/adminMiddleware.js';
import { makeEducator, getAllUsers } from '../controllers/adminController.js';
import { ensureUserExists } from '../middlewares/createUserMiddleware.js';

const adminRouter = express.Router();

// Apply middleware to all admin routes
adminRouter.use(ensureUserExists);

// Admin routes
adminRouter.post('/make-educator/:userId', protectAdmin, makeEducator);
adminRouter.get('/users', protectAdmin, getAllUsers);

export default adminRouter;
