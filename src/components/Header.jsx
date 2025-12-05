import React, { useState } from 'react';
import { Navbar, Container, Nav, Button, Offcanvas } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Header = () => {
  const [show, setShow] = useState(false); // Offcanvas (Mobile Menu) state
  
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  
  // Navigation Links with unique labels for the theme
  const navLinks = [
    { href: '#about', label: '01. ABOUT NODE', icon: 'person-fill' },
    { href: '#skills', label: '02. NODE CAPABILITIES', icon: 'tools' },
    { href: '#projects', label: '03. CORE PROJECTS', icon: 'code-square' },
    { href: '#contact', label: '04. INITIATE CONNECTION', icon: 'envelope-fill' },
  ];

  // Helper function for smooth scrolling and closing the menu
  const handleNavLinkClick = (e, href) => {
    e.preventDefault();
    handleClose(); // Close the menu when a link is clicked
    
    const targetElement = document.querySelector(href);
    if (targetElement) {
        // Smooth scroll to the target section
        targetElement.scrollIntoView({
            behavior: 'smooth'
        });
    }
  };


  return (
    <>
      {/* 👑 Fixed and Transparent Header (Controls the menu state) */}
      <Navbar variant="dark" expand="lg" fixed="top" className="custom-header">
        <Container fluid>
          
          {/* Logo and Brand Name */}
          <Navbar.Brand as={Link} to="/">
            <span className="brand-logo">{'<'}</span>
            <span className="brand-name">DevSphere</span>
            <span className="brand-logo">{' />'}</span>
          </Navbar.Brand>
          
          {/* Desktop Navigation (Visible on Large screens and up) */}
          <Nav className="ms-auto d-none d-lg-flex desktop-nav">
            {navLinks.map((link) => (
              // Display only the title portion on desktop
              <Nav.Link 
                key={link.href} 
                href={link.href} 
                onClick={(e) => handleNavLinkClick(e, link.href)}
                className="mx-3"
              >
                {link.label.split('. ')[1].trim()} 
              </Nav.Link>
            ))}
            <Nav.Link as={Link} to="/admin-login" className="btn btn-outline-info btn-sm ms-3">
              <i className="bi bi-lock-fill"></i> Admin
            </Nav.Link>
          </Nav>

          {/* Mobile Menu Toggle Button (Hamburger) - Visible on small screens */}
          <Nav className="ms-auto d-lg-none">
            <Button 
                variant="outline-info" 
                onClick={handleShow} // <-- Menu opening function
                className="menu-toggle-btn d-flex align-items-center"
                aria-label="Toggle Fullscreen Menu"
            >
                {/* Professional SVG Hamburger Icon (bi-list) */}
                <i className="bi bi-list fs-3"></i> 
            </Button>
          </Nav>
        </Container>
      </Navbar>

      {/* -------------------- UNIQUE MOBILE SLIDER MENU (Offcanvas) -------------------- */}
      <Offcanvas 
        show={show} 
        onHide={handleClose} 
        placement="end" 
        className="data-stream-slider" // Custom styling for the unique look
      >
        <Offcanvas.Header closeButton closeVariant="white" className="p-4 border-bottom border-info">
          <Offcanvas.Title className="text-info code-font">
            DATA STREAM MAP //
          </Offcanvas.Title>
        </Offcanvas.Header>
        
        <Offcanvas.Body className="d-flex flex-column p-4">
          <Nav className="flex-column mobile-nav-links">
            {navLinks.map((link, index) => (
              <Nav.Link 
                key={link.href} 
                href={link.href} 
                onClick={(e) => handleNavLinkClick(e, link.href)}
                className="unique-nav-link my-3"
              >
                <div className="link-text">
                    <i className={`bi bi-${link.icon} me-3 text-info`}></i>
                    {link.label} {/* Full label displayed on mobile */}
                </div>
                {/* Animated progress line below the link (Styled in custom.scss) */}
                <div className="link-progress-bar" style={{ animationDelay: `${index * 0.15}s` }}></div>
              </Nav.Link>
            ))}
          </Nav>

          <div className="mt-auto pt-4 border-top border-muted text-center">
             <Nav.Link as={Link} to="/admin-login" onClick={handleClose} className="btn btn-outline-info w-100 mt-3">
              <i className="bi bi-gear-fill"></i> Access Admin Console
            </Nav.Link>
            <p className="small text-muted mt-3">DevSphere Node: Synced</p>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default Header;