import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
  },
  imageUrl: {
    type: String,
  },
  role: {
    type: String,
    enum: ['student', 'educator', 'admin'],
    default: 'student',
  },
  enrolledCourses: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Course',
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Check if the model already exists to prevent overwriting
const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User; 