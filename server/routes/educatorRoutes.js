import express from 'express';
import {
  addCourse,
  educatorDashboardData,
  getEducatorCourses,
  getEnrolledStudentsData,
  updateRoleToEducator,
  updateCourse,
  deleteCourse
} from '../controllers/educatorController.js';
import upload from '../configs/multer.js';
import { protectEducator } from '../middlewares/authMiddleware.js';
import { ensureUserExists } from '../middlewares/createUserMiddleware.js';

const educatorRouter = express.Router();

// Apply ensureUserExists middleware to all routes
educatorRouter.use(ensureUserExists);

educatorRouter.get('/update-role', updateRoleToEducator);
educatorRouter.post('/add-course', upload.single('image'), protectEducator, addCourse);
educatorRouter.get('/courses', protectEducator, getEducatorCourses);
educatorRouter.put('/courses/:id', upload.single('image'), protectEducator, updateCourse);
educatorRouter.delete('/courses/:id', protectEducator, deleteCourse);
educatorRouter.get('/dashboard', protectEducator, educatorDashboardData);
educatorRouter.get('/enrolled-students', protectEducator, getEnrolledStudentsData);

export default educatorRouter;
