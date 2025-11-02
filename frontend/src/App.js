import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navigation from './components/Navigation';
import Login from './pages/Login';
import Register from './pages/Register';
import Survey from './pages/Survey';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Create a custom router component to suppress warnings
const CustomRouter = ({ children }) => {
  return (
    <Router future={{
      v7_startTransition: true,
      v7_relativeSplatPath: true
    }}>
      {children}
    </Router>
  );
};

function App() {
  return (
    <CustomRouter>
      <AuthProvider>
        <div className="App">
          <Navigation />
          <Container className="mt-4">
            <Routes>
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/survey" element={<ProtectedRoute><Survey /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/analytics" element={<AdminRoute><Analytics /></AdminRoute>} />
            </Routes>
          </Container>
        </div>
      </AuthProvider>
    </CustomRouter>
  );
}

function HomeRedirect() {
  const { user } = useAuth();
  return user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />;
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  return user && user.role === 'admin' ? children : <Navigate to="/survey" />;
}

export default App;