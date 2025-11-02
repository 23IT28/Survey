import React from 'react';
import { Card, Button, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <Row className="mb-4">
        <Col>
          <h2>Welcome, {user?.username}!</h2>
          <p className="text-muted">
            {user?.hasSubmittedSurvey 
              ? "Thank you for completing our survey!" 
              : "Ready to share your opinions? Take our quick survey!"}
          </p>
        </Col>
      </Row>

      <Row>
        <Col md={6} className="mb-4">
          <Card className="h-100">
            <Card.Body className="d-flex flex-column">
              <Card.Title>Take Survey</Card.Title>
              <Card.Text>
                {user?.hasSubmittedSurvey 
                  ? "You've already completed the survey. Thank you for your participation!"
                  : "Answer 5 random questions and share your valuable feedback with us."}
              </Card.Text>
              <div className="mt-auto">
                {user?.hasSubmittedSurvey ? (
                  <Button variant="outline-secondary" disabled>
                    Survey Completed
                  </Button>
                ) : (
                  <Button as={Link} to="/survey" variant="primary">
                    Start Survey
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        {user?.role === 'admin' && (
          <Col md={6} className="mb-4">
            <Card className="h-100">
              <Card.Body className="d-flex flex-column">
                <Card.Title>Analytics Dashboard</Card.Title>
                <Card.Text>
                  View survey results, participation statistics, and response analytics.
                </Card.Text>
                <div className="mt-auto">
                  <Button as={Link} to="/analytics" variant="info">
                    View Analytics
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        )}
      </Row>

      {!user?.hasSubmittedSurvey && (
        <Row className="mt-4">
          <Col>
            <Card className="bg-light">
              <Card.Body>
                <Card.Title>Survey Information</Card.Title>
                <ul>
                  <li>5 random questions will be selected for you</li>
                  <li>Questions can be multiple choice, true/false, or short answer</li>
                  <li>You can navigate between questions</li>
                  <li>Survey must be completed in one session</li>
                  <li>You can only submit the survey once</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default Dashboard;