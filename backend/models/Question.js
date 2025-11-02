import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema({
  id: String,
  text: String
});

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['MCQ', 'True-False', 'Short Answer'],
    required: true
  },
  options: [optionSchema],
  correctAnswer: {
    type: String,
    required: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  category: {
    type: String,
    default: 'General'
  }
}, {
  timestamps: true
});

export default mongoose.model('Question', questionSchema);