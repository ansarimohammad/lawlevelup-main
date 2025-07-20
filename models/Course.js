import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
    courseTitle: String,
    courseDescription: String,
    courseThumbnail: String,
    coursePrice: Number,
    isPublished: { type: Boolean, default: true },
    discount: Number,
    courseCategory: { type: String, default: 'law' },
    courseLevel: { type: String, default: 'beginner' },
    courseContent: { type: Array, default: [] },
    educator: String,
    enrolledStudents: { type: [String], default: [] },
    courseRatings: { type: Array, default: [] }
}, { 
    timestamps: true,
    minimize: false,
    strict: false,
    collection: 'courses' // Explicitly set collection name
});

// Use existing model if it exists, otherwise create new one
const Course = mongoose.models.Course || mongoose.model('Course', courseSchema);

export default Course;
