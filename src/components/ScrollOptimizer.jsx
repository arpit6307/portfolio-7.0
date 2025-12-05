import React, { useState, useEffect } from 'react';
import { Button } from 'react-bootstrap';

const ScrollOptimizer = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  const toggleVisibility = () => {
    if (window.pageYOffset > 300) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  // Smooth scroll to top
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    window.addEventListener('scroll', toggleVisibility);
    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);

  return (
    <Button
      onClick={scrollToTop}
      className={`scroll-optimizer-btn code-font ${isVisible ? 'visible' : 'hidden'}`}
      variant="info"
      aria-label="Scroll to Top"
    >
        <i className="bi bi-arrow-up-circle-fill me-2"></i> OPTIMIZE STREAM
    </Button>
  );
};

export default ScrollOptimizer;