import React, { useState, useEffect } from 'react';
import { Card, Button, Alert, Spinner, Form } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api'; // Correct import

const Survey = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/questions/random?count=5'); // Use api service
      setQuestions(response.data.questions);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching questions:', error);
      setError('Failed to load questions. Please make sure the backend server is running.');
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError('');

      // Validate all questions are answered
      const unansweredQuestions = questions.filter(q => !answers[q._id] || answers[q._id].toString().trim() === '');
      if (unansweredQuestions.length > 0) {
        setError('Please answer all questions before submitting.');
        setSubmitting(false);
        return;
      }

      // Prepare response data
      const responseData = {
        sessionId,
        questions: questions.map(q => ({
          questionId: q._id,
          questionText: q.questionText,
          questionType: q.type,
          answer: answers[q._id]
        }))
      };

      const response = await api.post('/responses/submit', responseData);
      
      if (response.data.success) {
        setSuccess('Survey submitted successfully! Thank you for your participation.');
        
        // Update local user state
        const updatedUser = { ...user, hasSubmittedSurvey: true };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        window.dispatchEvent(new Event('storage'));
      } else {
        setError(response.data.message || 'Failed to submit survey');
      }

    } catch (error) {
      console.error('Error submitting survey:', error);
      setError(error.response?.data?.message || 'Failed to submit survey. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (user?.hasSubmittedSurvey) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Alert variant="success">
            <h4>Thank You!</h4>
            <p>You have already completed the survey. We appreciate your participation!</p>
          </Alert>
        </Card.Body>
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading questions...</span>
        </Spinner>
        <p>Loading your survey questions...</p>
      </div>
    );
  }

  if (questions.length === 0 && !error) {
    return (
      <Alert variant="warning">
        No questions available at the moment. Please try again later.
      </Alert>
    );
  }

  const currentQ = questions[currentQuestion];

  return (
    <Card>
      <Card.Header>
        <h3>Survey Questions</h3>
        <div className="progress">
          <div 
            className="progress-bar" 
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          >
            Question {currentQuestion + 1} of {questions.length}
          </div>
        </div>
      </Card.Header>
      
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}
        
        {!success && questions.length > 0 && (
          <>
            <div className="question-section">
              <h5>{currentQ.questionText}</h5>
              <p className="text-muted">Type: {currentQ.type}</p>
              
              {currentQ.type === 'MCQ' && currentQ.options && (
                <div className="options-list">
                  {currentQ.options.map(option => (
                    <Form.Check
                      key={option.id}
                      type="radio"
                      id={`option-${option.id}`}
                      name={`question-${currentQ._id}`}
                      label={option.text}
                      checked={answers[currentQ._id] === option.id}
                      onChange={() => handleAnswerChange(currentQ._id, option.id)}
                      className="mb-2"
                    />
                  ))}
                </div>
              )}

              {currentQ.type === 'True-False' && (
                <div className="options-list">
                  <Form.Check
                    type="radio"
                    name={`question-${currentQ._id}`}
                    label="True"
                    checked={answers[currentQ._id] === 'true'}
                    onChange={() => handleAnswerChange(currentQ._id, 'true')}
                    className="mb-2"
                  />
                  <Form.Check
                    type="radio"
                    name={`question-${currentQ._id}`}
                    label="False"
                    checked={answers[currentQ._id] === 'false'}
                    onChange={() => handleAnswerChange(currentQ._id, 'false')}
                    className="mb-2"
                  />
                </div>
              )}

              {currentQ.type === 'Short Answer' && (
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Type your answer here..."
                  value={answers[currentQ._id] || ''}
                  onChange={(e) => handleAnswerChange(currentQ._id, e.target.value)}
                />
              )}
            </div>

            <div className="navigation-buttons mt-4 d-flex justify-content-between">
              <Button 
                variant="outline-primary" 
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
              >
                Previous
              </Button>
              
              {currentQuestion < questions.length - 1 ? (
                <Button 
                  variant="primary" 
                  onClick={handleNext}
                >
                  Next
                </Button>
              ) : (
                <Button 
                  variant="success" 
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Survey'}
                </Button>
              )}
            </div>
          </>
        )}
      </Card.Body>
    </Card>
  );
};

export default Survey;