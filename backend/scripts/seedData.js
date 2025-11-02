import mongoose from 'mongoose';
import Question from '../models/Question.js';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const sampleQuestions = [
  {
    questionText: "How satisfied are you with our product?",
    type: "MCQ",
    options: [
      { id: "1", text: "Very Satisfied" },
      { id: "2", text: "Satisfied" },
      { id: "3", text: "Neutral" },
      { id: "4", text: "Dissatisfied" },
      { id: "5", text: "Very Dissatisfied" }
    ],
    category: "Satisfaction"
  },
  {
    questionText: "How likely are you to recommend our service to others?",
    type: "MCQ",
    options: [
      { id: "1", text: "Very Likely" },
      { id: "2", text: "Likely" },
      { id: "3", text: "Neutral" },
      { id: "4", text: "Unlikely" },
      { id: "5", text: "Very Unlikely" }
    ],
    category: "Recommendation"
  },
  {
    questionText: "The website is easy to navigate.",
    type: "True-False",
    options: [
      { id: "true", text: "True" },
      { id: "false", text: "False" }
    ],
    category: "Usability"
  },
  {
    questionText: "What features would you like to see in future updates?",
    type: "Short Answer",
    category: "Feedback"
  },
  {
    questionText: "How would you rate our customer support?",
    type: "MCQ",
    options: [
      { id: "1", text: "Excellent" },
      { id: "2", text: "Good" },
      { id: "3", text: "Average" },
      { id: "4", text: "Poor" },
      { id: "5", text: "Very Poor" }
    ],
    category: "Support"
  }
];

const createAdminUser = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@survey.com' });
    if (!existingAdmin) {
      const adminUser = new User({
        username: 'admin',
        email: 'admin@survey.com',
        password: 'admin123',
        role: 'admin'
      });
      await adminUser.save();
      console.log('✅ Admin user created successfully!');
      console.log('📧 Email: admin@survey.com');
      console.log('🔑 Password: admin123');
      console.log('👨‍💼 Role: admin');
    } else {
      console.log('ℹ️ Admin user already exists');
      console.log('📧 Email: admin@survey.com');
      console.log('🔑 Password: admin123');
    }
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  }
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/survey-app');
    console.log('✅ Connected to MongoDB');

    // Clear existing questions (but keep users)
    await Question.deleteMany({});
    console.log('✅ Cleared existing questions');

    // Insert sample questions
    await Question.insertMany(sampleQuestions);
    console.log('✅ Sample questions inserted successfully');

    // Create admin user
    await createAdminUser();

    // Verify data
    const questionCount = await Question.countDocuments();
    const userCount = await User.countDocuments();
    
    console.log('\n📊 Database Summary:');
    console.log(`   Questions: ${questionCount}`);
    console.log(`   Users: ${userCount}`);
    console.log('\n🎯 You can now login as admin using:');
    console.log('   Email: admin@survey.com');
    console.log('   Password: admin123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();