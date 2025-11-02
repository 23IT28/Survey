import express from 'express';
import Question from '../models/Question.js';
import { auth } from '../middleware/auth.js'; // Named import

const router = express.Router();

// Get random questions (Randomization Module)
router.get('/random', auth, async (req, res) => {
  try {
    const count = parseInt(req.query.count) || 5;
    
    const randomQuestions = await Question.aggregate([
      { $match: { isActive: true } },
      { $sample: { size: count } },
      { $project: { 
        questionText: 1, 
        type: 1, 
        options: 1,
        category: 1 
      }}
    ]);

    res.json({
      success: true,
      questions: randomQuestions,
      count: randomQuestions.length
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching questions', 
      error: error.message 
    });
  }
});

// Admin routes for question management
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const question = new Question(req.body);
    await question.save();

    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      question
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: 'Error creating question', 
      error: error.message 
    });
  }
});

// Get all questions (admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const questions = await Question.find().sort({ createdAt: -1 });
    res.json({ success: true, questions });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching questions', 
      error: error.message 
    });
  }
});

export default router;