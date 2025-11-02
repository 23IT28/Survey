import express from 'express';
import Response from '../models/Response.js';
import User from '../models/User.js';
import { auth, requireAdmin } from '../middleware/auth.js'; // Updated import

const router = express.Router();

// Submit survey responses
router.post('/submit', auth, async (req, res) => {
  try {
    const { questions, sessionId } = req.body;
    const userId = req.user._id;

    // Check if user already submitted
    const existingResponse = await Response.findOne({ userId, completed: true });
    if (existingResponse) {
      return res.status(400).json({ 
        success: false, 
        message: 'You have already submitted the survey' 
      });
    }

    // Validate all questions are answered
    if (!questions || questions.length !== 5) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please answer all 5 questions' 
      });
    }

    for (let question of questions) {
      if (!question.answer || question.answer.toString().trim() === '') {
        return res.status(400).json({ 
          success: false, 
          message: 'Please answer all questions' 
        });
      }
    }

    // Save response
    const response = new Response({
      userId,
      sessionId,
      questions,
      completed: true
    });

    await response.save();

    // Update user's submission status
    await User.findByIdAndUpdate(userId, { hasSubmittedSurvey: true });

    res.json({
      success: true,
      message: 'Survey submitted successfully!',
      responseId: response._id
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error submitting survey', 
      error: error.message 
    });
  }
});

// Get analytics (admin only) - UPDATED
router.get('/analytics', auth, requireAdmin, async (req, res) => {
  try {
    console.log('Analytics request from user:', req.user.email, 'Role:', req.user.role);

    const totalResponses = await Response.countDocuments({ completed: true });
    const totalUsers = await User.countDocuments({ role: 'user' });
    
    // Get participation rate
    const usersSubmitted = await User.countDocuments({ 
      hasSubmittedSurvey: true,
      role: 'user'
    });
    
    const participationRate = totalUsers > 0 ? (usersSubmitted / totalUsers) * 100 : 0;

    // Get question statistics
    const questionStats = await Response.aggregate([
      { $unwind: '$questions' },
      {
        $group: {
          _id: '$questions.questionId',
          questionText: { $first: '$questions.questionText' },
          responseCount: { $sum: 1 },
          answers: { $push: '$questions.answer' }
        }
      }
    ]);

    // Get recent responses
    const recentResponses = await Response.find({ completed: true })
      .populate('userId', 'username email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      analytics: {
        totalResponses,
        totalUsers,
        usersSubmitted,
        participationRate: Math.round(participationRate),
        questionStats,
        recentResponses
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching analytics', 
      error: error.message 
    });
  }
});

export default router;