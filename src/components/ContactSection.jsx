import React, { useState } from 'react';
import { Container, Form, Button, Alert, Card, Row, Col } from 'react-bootstrap';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';

const ContactSection = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); 
  
  const messagesCollectionRef = collection(db, 'messages');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      await addDoc(messagesCollectionRef, {
        ...formData,
        sentAt: new Date(), 
      });
      setStatus({ type: 'success', text: 'Protocol initiated. Data stream acknowledged. I will reply soon.' });
      setFormData({ name: '', email: '', message: '' }); 
    } catch (err) {
      console.error(err);
      setStatus({ type: 'danger', text: 'Protocol failed. Connection error detected.' });
    } finally {
      setLoading(false);
    }
  };

  // Static Metadata (Contact Info)
  const contactMetadata = {
    email: 'contact@devsphere.com',
    phone: '+91 98765 43210',
    location: 'Digital Nexus Point, Earth',
    socials: [
        { name: 'GitHub', icon: 'github', url: '#github' },
        { name: 'LinkedIn', icon: 'linkedin', url: '#linkedin' },
        { name: 'Twitter', icon: 'twitter', url: '#twitter' },
    ]
  };

  return (
    <section id="contact">
      <Container>
        <h2 className="text-center mb-2 display-5 text-highlight">📡 CONNECTION PROTOCOL INITIATOR</h2>
        <p className="text-center text-muted mb-5 code-font">// Establish Secure Connection with DevSphere Node</p>
        
        <Row className="justify-content-center">
            
            {/* 1. Metadata Block (40% width) */}
            <Col md={4} className="mb-4 mb-md-0">
                <Card className="contact-protocol-card h-100 p-4 shadow-lg">
                    <h5 className="text-info mb-3">System Log</h5>
                    
                    {/* Log Lines */}
                    <div className="metadata-block mb-4 code-font">
                        <p className="mb-1 text-highlight">STATUS: AWAITING INPUT</p>
                        <p className="mb-1">NODE_LOCATION: {contactMetadata.location}</p>
                        <p className="mb-1">NODE_EMAIL: {contactMetadata.email}</p>
                        <p className="mb-0">NODE_PHONE: {contactMetadata.phone}</p>
                    </div>

                    <h5 className="text-info mb-3">Social Data Stream</h5>
                    <div className="d-flex justify-content-around">
                        {contactMetadata.socials.map(social => (
                            <a 
                                key={social.name} 
                                href={social.url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="social-icon-link"
                                aria-label={social.name}
                            >
                                <i className={`bi bi-${social.icon}`} style={{ fontSize: '2.5rem' }}></i>
                            </a>
                        ))}
                    </div>
                </Card>
            </Col>

            {/* 2. Command Form (60% width) */}
            <Col md={8}>
                <Card className="contact-protocol-card h-100 p-5 shadow-lg">
                    <h4 className="text-light mb-4">Execute Command: /send_message</h4>
                    {status && <Alert variant={status.type} className="code-font">{status.text}</Alert>}
                    
                    <Form onSubmit={handleSubmit}>
                        
                        <Form.Group className="mb-3" controlId="name">
                            <Form.Label className="code-font">Arg 1: User Name</Form.Label>
                            <Form.Control type="text" value={formData.name} onChange={handleChange} required className="form-control-command" />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="email">
                            <Form.Label className="code-font">Arg 2: Return Email</Form.Label>
                            <Form.Control type="email" value={formData.email} onChange={handleChange} required className="form-control-command" />
                        </Form.Group>

                        <Form.Group className="mb-4" controlId="message">
                            <Form.Label className="code-font">Arg 3: Payload Message</Form.Label>
                            <Form.Control as="textarea" rows={4} value={formData.message} onChange={handleChange} required className="form-control-command" />
                        </Form.Group>

                        <Button variant="primary" type="submit" disabled={loading} className="btn-lg w-100 mt-2">
                            <i className="bi bi-send-fill me-2"></i> 
                            {loading ? 'INITIATING PROTOCOL...' : 'EXECUTE PROTOCOL'}
                        </Button>
                    </Form>
                </Card>
            </Col>
        </Row>
      </Container>
    </section>
  );
};

export default ContactSection;