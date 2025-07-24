import mongoose from 'mongoose';

const PurchaseSchema = new mongoose.Schema({
  user: {
    type: String,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  baseAmount: {
    type: Number,
    required: true
  },
  gstAmount: {
    type: Number,
    required: true,
    default: 0
  },
  gstRate: {
    type: Number,
    required: true,
    default: 0
  },
  gstEnabled: {
    type: Boolean,
    required: true,
    default: false
  },
  gstinNumber: {
    type: String,
    default: ''
  },
  paymentMethod: {
    type: String,
    required: true
  },
  paymentId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  purchaseDate: {
    type: Date,
    default: Date.now
  },
  paymentDate: {
    type: Date
  }
}, { timestamps: true });

export default mongoose.models.Purchase || mongoose.model('Purchase', PurchaseSchema); 