import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Form, Button, Card, Alert, InputGroup } from 'react-bootstrap';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // New state for password toggle
  const navigate = useNavigate();
  
  const { currentUser } = useAuth(); 

  // FIX: Use useEffect to handle navigation based on authentication status.
  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard', { replace: true });
    }
  }, [currentUser, navigate]); 

  // Function to handle login submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Success navigation is handled by the useEffect above
    } catch (err) {
      console.error("Login attempt failed:", err);
      // Display a theme-specific error message
      setError('ACCESS DENIED: Invalid credentials or network offline. System Security Protocol engaged.');
    } finally {
      setLoading(false);
    }
  };
  
  // Custom loading message for thematic display
  const statusMessage = loading 
    ? "INITIATING ACCESS PROTOCOL..." 
    : (error ? "ACCESS ATTEMPT FAILED" : "AWAITING CREDENTIALS...");


  if (currentUser) {
      return (
          <Container className="text-center p-5" style={{ minHeight: "100vh", backgroundColor: '#121212' }}>
              <p className="text-info code-font">PROTOCOL ACCEPTED: Redirecting to Dashboard...</p>
              <div className="spinner-border text-info" role="status"></div>
          </Container>
      );
  }

  return (
    <Container 
        className="d-flex align-items-center justify-content-center bg-dark-primary" // Use primary dark background
        style={{ minHeight: "100vh" }}
    >
      <div className="w-100" style={{ maxWidth: '450px' }}>
        <Card className="shadow-lg bg-dark-secondary system-access-card">
          <Card.Body className="p-5">
            
            <h2 className="text-center mb-1 text-highlight">SYSTEM ACCESS PORTAL</h2>
            <p className="text-center mb-4 code-font text-muted">DevSphere Node: Administrator Login</p>
            
            {/* System Status Log */}
            <Alert 
                variant={error ? "danger" : "info"} 
                className="code-font mb-4 border-info"
                style={{ backgroundColor: error ? '#400000' : '#121212' }}
            >
                <i className={`bi bi-${error ? 'x-octagon-fill' : 'terminal-fill'} me-2`}></i>
                {statusMessage}
            </Alert>

            <Form onSubmit={handleSubmit}>
              
              {/* Email Input */}
              <Form.Group id="email" className="mb-3">
                <Form.Label className="text-light code-font">USERNAME (Email)</Form.Label>
                <InputGroup>
                  <InputGroup.Text className="bg-dark-primary border-info text-info">
                    <i className="bi bi-person-fill"></i>
                  </InputGroup.Text>
                  <Form.Control 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    className="form-control-command" // Command input style
                    placeholder="Enter node key..."
                  />
                </InputGroup>
              </Form.Group>
              
              {/* Password Input with Toggle */}
              <Form.Group id="password" className="mb-4">
                <Form.Label className="text-light code-font">PASSWORD (Auth Code)</Form.Label>
                <InputGroup>
                  <InputGroup.Text className="bg-dark-primary border-info text-info">
                    <i className="bi bi-lock-fill"></i>
                  </InputGroup.Text>
                  <Form.Control 
                    type={showPassword ? "text" : "password"} // Toggle functionality
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    className="form-control-command"
                    placeholder="Enter security sequence..."
                  />
                  {/* Password Toggle Button */}
                  <Button 
                    variant="outline-info" 
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <i className={`bi bi-${showPassword ? 'eye-slash-fill' : 'eye-fill'}`}></i>
                  </Button>
                </InputGroup>
              </Form.Group>
              
              {/* Submit Button */}
              <Button disabled={loading} className="w-100 btn-primary btn-lg mt-3" type="submit">
                <i className={`bi bi-${loading ? 'arrow-clockwise' : 'shield-lock-fill'} me-2`}></i>
                {loading ? 'SYNCHRONIZING...' : 'GRANT ACCESS'}
              </Button>
              
              <div className="text-center mt-3">
                  <Link to="/" className="text-muted small code-font">← RETURN TO PUBLIC NODE</Link>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </div>
    </Container>
  );
};

export default AdminLogin;