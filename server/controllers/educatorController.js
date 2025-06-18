import { v2 as cloudinary } from 'cloudinary';
import Course from '../models/Course.js';
import { Purchase } from '../models/Purchase.js';
import User from '../models/User.js';
import { clerkClient } from '@clerk/express';

export const updateRoleToEducator = async (req, res) => {
  try {
    const userId = req.auth.userId;
    await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata: { role: 'educator' },
    });

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      const clerkUser = await clerkClient.users.getUser(userId);
      await User.create({
        _id: userId,
        name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim(),
        email: clerkUser.emailAddresses[0].emailAddress,
        imageUrl: clerkUser.imageUrl,
        role: 'educator'
      });
    } else {
      existingUser.role = 'educator';
      await existingUser.save();
    }

    res.json({ success: true, message: 'You can publish a course now' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const addCourse = async (req, res) => {
  try {
    const { courseData } = req.body;
    const imageFile = req.file;
    const educatorId = req.auth.userId;

    if (!imageFile) return res.json({ success: false, message: 'Thumbnail Not Attached' });

    const parsedCourseData = JSON.parse(courseData);
    parsedCourseData.educator = educatorId;

    const newCourse = await Course.create(parsedCourseData);
    const imageUpload = await cloudinary.uploader.upload(imageFile.path);
    newCourse.courseThumbnail = imageUpload.secure_url;
    await newCourse.save();

    res.json({ success: true, message: 'Course Added' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getEducatorCourses = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    res.json({ success: true, courses });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const educatorId = req.auth.userId;
    const { courseData } = req.body;
    const parsedData = courseData ? JSON.parse(courseData) : {};

    const existingCourse = await Course.findOne({ _id: courseId, educator: educatorId });
    if (!existingCourse) return res.status(404).json({ success: false, message: 'Course not found or unauthorized' });

    if (req.file) {
      const imageUpload = await cloudinary.uploader.upload(req.file.path);
      parsedData.courseThumbnail = imageUpload.secure_url;
    }

    const updated = await Course.findByIdAndUpdate(courseId, parsedData, { new: true });
    res.json({ success: true, message: 'Course updated', course: updated });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const educatorId = req.auth.userId;

    const deleted = await Course.findOneAndDelete({ _id: courseId, educator: educatorId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Course not found or unauthorized' });

    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// educatorDashboardData and getEnrolledStudentsData stay the same...
export const educatorDashboardData = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    const totalCourses = courses.length;
    // You can add more dashboard logic here, e.g., total students, earnings, etc.
    res.json({ success: true, totalCourses, courses });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Add the missing getEnrolledStudentsData export
export const getEnrolledStudentsData = async (req, res) => {
  try {
    const educatorId = req.auth.userId;
    // Find courses by this educator
    const courses = await Course.find({ educator: educatorId }).select('_id');
    const courseIds = courses.map(course => course._id);

    // Find purchases for these courses
    const purchases = await Purchase.find({ course: { $in: courseIds } }).populate('user', 'name email');

    // Group students by course
    const studentsByCourse = {};
    purchases.forEach(purchase => {
      const courseId = purchase.course.toString();
      if (!studentsByCourse[courseId]) studentsByCourse[courseId] = [];
      studentsByCourse[courseId].push(purchase.user);
    });

    res.json({ success: true, studentsByCourse });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};