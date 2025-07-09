import mongoose from 'mongoose';

const CourseProgressSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true 
  },
  courseId: { 
    type: String, 
    required: true 
  },
  completed: { 
    type: Boolean, 
    default: false 
  },
  lectureCompleted: []
}, { timestamps: true, minimize: false });

// Create a compound index for userId and courseId for faster lookups
CourseProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export default mongoose.models.CourseProgress || mongoose.model('CourseProgress', CourseProgressSchema); 