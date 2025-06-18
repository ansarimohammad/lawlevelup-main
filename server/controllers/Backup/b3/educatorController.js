import { v2 as cloudinary } from 'cloudinary';
import Course from '../models/Course.js';
import { Purchase } from '../models/Purchase.js';
import User from '../models/User.js';
import { clerkClient } from '@clerk/express';

export const updateRoleToEducator = async (req, res) => {
  try {
    const userId = req.auth.userId;
    const clerkUser = await clerkClient.users.getUser(userId);
    const currentMetadata = clerkUser.publicMetadata || {};
    await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata: { ...currentMetadata, role: 'educator' },
    });

    const existingUser = await User.findById(userId);
    if (!existingUser) {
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

    res.json({ success: true, message: 'Course Added Successfully' });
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

export const educatorDashboardData = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    const totalCourses = courses.length;
    const courseIds = courses.map(course => course._id);

    // Only completed purchases
    const purchases = await Purchase.find({ courseId: { $in: courseIds }, status: 'completed' })
      .populate('userId', 'name imageUrl')
      .populate('courseId', 'courseTitle');

    // Calculate total earnings
    const totalEarnings = purchases.reduce((sum, purchase) => sum + (purchase.amount || 0), 0);

    // Calculate unique enrolled students
    const uniqueStudentIds = new Set(purchases.map(p => p.userId?._id?.toString() || p.userId?.toString()));
    const totalEnrolled = uniqueStudentIds.size;

    // Prepare latest enrollments (limit to 10, sorted by most recent)
    const enrolledStudentsData = purchases
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 10)
      .map(purchase => ({
        student: {
          name: purchase.userId?.name || 'Unknown',
          imageUrl: purchase.userId?.imageUrl || '',
        },
        courseTitle: purchase.courseId?.courseTitle || 'Unknown',
        date: purchase.createdAt,
      }));

    res.json({
      success: true,
      dashboardData: {
        totalCourses,
        totalEarnings,
        totalEnrolled,
        enrolledStudentsData,
      }
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getEnrolledStudentsData = async (req, res) => {
  try {
    const educatorId = req.auth.userId;
    const courses = await Course.find({ educator: educatorId }).select('_id courseTitle');
    const courseMap = {};
    courses.forEach(course => { courseMap[course._id.toString()] = course.courseTitle; });
    const courseIds = courses.map(course => course._id);

    const purchases = await Purchase.find({ courseId: { $in: courseIds }, status: 'completed' })
      .populate('userId', 'name imageUrl')
      .sort({ createdAt: -1 });

    // Flat array for frontend
    const enrolledStudents = purchases.map(purchase => ({
      student: {
        name: purchase.userId?.name || 'Unknown',
        imageUrl: purchase.userId?.imageUrl || '',
      },
      courseTitle: courseMap[purchase.courseId.toString()] || 'Unknown',
      purchaseDate: purchase.createdAt,
    }));

    res.json({ success: true, enrolledStudents });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
