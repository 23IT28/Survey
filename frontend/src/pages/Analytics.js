import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, Spinner, Alert, Button } from 'react-bootstrap';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Analytics = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching analytics as user:', user?.email, 'Role:', user?.role);
      
      const response = await api.get('/responses/analytics');
      setAnalytics(response.data.analytics);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      if (error.response?.status === 401) {
        setError('Authentication failed. Please login again.');
      } else if (error.response?.status === 403) {
        setError('Access denied. Admin privileges required.');
      } else {
        setError('Failed to load analytics. Please try again.');
      }
      setLoading(false);
    }
  };

  const testAuth = async () => {
    try {
      const response = await api.get('/responses/test-auth');
      console.log('Auth test successful:', response.data);
      alert('Authentication test successful! Check console for details.');
    } catch (error) {
      console.error('Auth test failed:', error);
      alert('Authentication test failed! Check console for details.');
    }
  };

  if (loading) {
    return (
      <div className="text-center">
        <Spinner animation="border" />
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Alert variant="danger">
          <h4>Error Loading Analytics</h4>
          <p>{error}</p>
          <div className="mt-3">
            <Button variant="primary" onClick={fetchAnalytics} className="me-2">
              Retry
            </Button>
            <Button variant="outline-secondary" onClick={testAuth}>
              Test Authentication
            </Button>
          </div>
        </Alert>
        
        <Card className="mt-4">
          <Card.Header>
            <h5>Debug Information</h5>
          </Card.Header>
          <Card.Body>
            <p><strong>Current User:</strong> {user?.username} ({user?.email})</p>
            <p><strong>Role:</strong> {user?.role}</p>
            <p><strong>Token:</strong> {localStorage.getItem('token') ? 'Present' : 'Missing'}</p>
          </Card.Body>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Survey Analytics</h2>
        <Button variant="outline-primary" onClick={fetchAnalytics}>
          Refresh Data
        </Button>
      </div>
      
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Total Responses</Card.Title>
              <Card.Text className="h3 text-primary">
                {analytics?.totalResponses || 0}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Total Users</Card.Title>
              <Card.Text className="h3 text-success">
                {analytics?.totalUsers || 0}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Completed Surveys</Card.Title>
              <Card.Text className="h3 text-info">
                {analytics?.usersSubmitted || 0}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Participation Rate</Card.Title>
              <Card.Text className="h3 text-warning">
                {analytics?.participationRate || 0}%
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card>
        <Card.Header>
          <h5>Recent Responses</h5>
        </Card.Header>
        <Card.Body>
          {analytics?.recentResponses?.length > 0 ? (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Submitted At</th>
                  <th>Questions Answered</th>
                </tr>
              </thead>
              <tbody>
                {analytics.recentResponses.map(response => (
                  <tr key={response._id}>
                    <td>{response.userId?.username || 'N/A'}</td>
                    <td>{response.userId?.email || 'N/A'}</td>
                    <td>{new Date(response.createdAt).toLocaleString()}</td>
                    <td>{response.questions.length}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <Alert variant="info">
              No survey responses yet.
            </Alert>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default Analytics;