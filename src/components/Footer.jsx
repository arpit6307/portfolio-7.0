import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Footer = () => {
  
  // Navigation Links
  const navLinks = [
    { to: '#about', label: 'About Node' },
    { to: '#skills', label: 'Capabilities' },
    { to: '#projects', label: 'Archives' },
    { to: '#contact', label: 'Protocol' },
  ];

  // Social Links
  const socialLinks = [
    { icon: 'github', url: '#github' },
    { icon: 'linkedin', url: '#linkedin' },
    { icon: 'twitter', url: '#twitter' },
  ];

  return (
    <footer>
      <Container>
        <Row className="py-3">
          
          {/* 1. Brand Logo (Left Side) */}
          <Col md={4} className="mb-4 mb-md-0">
            <div className="footer-logo mb-3">
              <span className="accent-char">{'<'}</span>DevSphere<span className="accent-char">{' />'}</span>
            </div>
            
            {/* Developer Credit */}
            <p className="dev-credit">
              // Developed with <i className="bi bi-heart-fill" style={{color: '#E31B23'}}></i> Arpit Singh Yadav
            </p>
            <p className="dev-credit mb-0">
              // Status: Deployment Finalized - {new Date().getFullYear()}
            </p>
          </Col>

          {/* 2. Quick Links (Center) */}
          <Col md={4} className="mb-4 mb-md-0 text-center">
            <h5 className="text-info code-font mb-3">// QUICK ACCESS MAP</h5>
            <div className="d-flex justify-content-center flex-wrap">
              {navLinks.map(link => (
                <a 
                  key={link.label} 
                  href={link.to} 
                  className="footer-link mx-3"
                >
                  {link.label}
                </a>
              ))}
              <Link to="/admin-login" className="footer-link ms-3">
                 [ADMIN]
              </Link>
            </div>
          </Col>

          {/* 3. Social & Policy Links (Right Side) */}
          <Col md={4} className="text-center text-md-end">
            <h5 className="text-info code-font mb-3">// DATA STREAM LINKS</h5>
            
            {/* Social Icons */}
            <div className="mb-3">
              {socialLinks.map(social => (
                <a 
                  key={social.name} 
                  href={social.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-icon-link social-icon-footer"
                >
                  <i className={`bi bi-${social.icon}`}></i>
                </a>
              ))}
            </div>
            
            {/* Policy/Copyright */}
            <p className="small code-font mb-0">
              DevSphere v4.0. All Rights Reserved.
            </p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;