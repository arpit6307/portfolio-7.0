import React, { useState, useEffect } from 'react';
import { Card, Alert, ListGroup, Button, Spinner, Badge, Row, Col } from 'react-bootstrap';
import { collection, query, onSnapshot, deleteDoc, doc, orderBy } from 'firebase/firestore'; 
import { db } from '../../firebase';

const ContactMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortKey, setSortKey] = useState('sentAt'); // Default sort key
  
  const messagesCollectionRef = collection(db, 'messages');

  // 1. Fetch Messages in Real-time (Read)
  useEffect(() => {
    // Query to order messages by the time they were sent (newest first)
    const q = query(messagesCollectionRef, orderBy(sortKey, 'desc'));

    // Set up real-time listener using onSnapshot
    const unsubscribe = onSnapshot(q, (snapshot) => {
      try {
        const fetchedMessages = snapshot.docs.map(document => {
            const data = document.data();
            return {
                ...data,
                id: document.id,
                // Format Firestore Timestamp for display
                sentAtDisplay: data.sentAt ? data.sentAt.toDate().toLocaleString() : 'N/A'
            };
        });
        setMessages(fetchedMessages);
        setError(null);
      } catch (err) {
        console.error("Error fetching real-time messages:", err);
        setError("ERROR: Failed to load protocol data. Check system connection.");
      } finally {
        setLoading(false);
      }
    });

    // Clean up the listener when the component unmounts
    return () => unsubscribe();
  }, [sortKey]); // Rerun effect if sortKey changes

  // 2. Delete Message (Delete)
  const handleDeleteMessage = async (id, name) => {
    if (window.confirm(`WARNING: Initiate PURGE PROTOCOL for message from ${name}?`)) {
      try {
        const messageDoc = doc(db, 'messages', id);
        await deleteDoc(messageDoc);
        // UI automatically updates due to onSnapshot listener
      } catch (err) {
        console.error("Deletion Protocol Failed:", err);
        alert("ERROR: Deletion protocol failed. Check logs.");
      }
    }
  };

  const getStatusBadge = (index) => {
      // Logic: Mark the newest messages as 'NEW'
      return index < 5 ? 
          <Badge bg="info" className="code-font text-dark">NEW PROTOCOL</Badge> : 
          <Badge bg="secondary" className="code-font">ARCHIVED</Badge>;
  };

  return (
    <Card className="p-0 border-0 module-card">
      <div className="p-4 bg-dark-secondary border-bottom border-muted">
        <h4 className="text-highlight code-font mb-1">// MONITOR: INCOMING PROTOCOL DATA</h4>
        <p className="text-muted small code-font">-- Review and manage connection requests from public node --</p>
      </div>

      <div className="p-4 bg-dark-primary">
        {/* Status Log */}
        {error && <Alert variant="danger" className="code-font border-info">{error}</Alert>}
        
        <Row className="mb-3 code-font">
            <Col><h5 className="text-info">PROTOCOL LOGS ({messages.length})</h5></Col>
            <Col xs="auto">
                <Button 
                    variant="outline-info" 
                    size="sm" 
                    onClick={() => setSortKey('sentAt')}
                    disabled={sortKey === 'sentAt'}
                >
                    Sort by Date
                </Button>
            </Col>
        </Row>
        
        {loading ? (
            <div className="text-center p-5">
                <Spinner animation="border" variant="info" size="sm" />
                <p className="mt-2 text-muted code-font">Establishing data stream...</p>
            </div>
        ) : (
            <ListGroup variant="flush">
                {messages.length === 0 ? (
                    <Alert variant="secondary" className="text-center mt-3 bg-dark-tertiary border-info code-font">
                        LOG: No active incoming protocols found. System is clear.
                    </Alert>
                ) : (
                    messages.map((msg, index) => (
                        <ListGroup.Item key={msg.id} className="bg-dark-secondary text-light border-info mb-3 rounded shadow-sm">
                            
                            {/* Header: Name, Status, Date */}
                            <div className="d-flex justify-content-between align-items-start mb-2 border-bottom border-muted pb-2">
                                <div className="code-font">
                                    <strong className="me-2 text-highlight">USER_ID: {msg.name}</strong> 
                                </div>
                                <div className="text-end">
                                    {getStatusBadge(index)}
                                    <span className="text-muted small ms-3 code-font">TIME: {msg.sentAtDisplay}</span>
                                </div>
                            </div>
                            
                            {/* Body: Email and Message Payload */}
                            <Row className="code-font small">
                                <Col md={12} className="mb-2">
                                    <span className="text-info">// EMAIL_RETURN_ADDRESS:</span> {msg.email}
                                </Col>
                                <Col md={12}>
                                    <Card className="p-3 border-0 bg-dark-tertiary">
                                        <span className="text-highlight"> PAYLOAD:</span> {msg.message}
                                    </Card>
                                </Col>
                            </Row>
                            
                            {/* Footer: Action */}
                            <div className="text-end mt-3">
                                <Button 
                                    variant="danger" 
                                    size="sm" 
                                    onClick={() => handleDeleteMessage(msg.id, msg.name)}
                                >
                                    <i className="bi bi-trash-fill me-2"></i> PURGE PROTOCOL
                                </Button>
                            </div>
                        </ListGroup.Item>
                    ))
                )}
            </ListGroup>
        )}
      </div>
    </Card>
  );
};

export default ContactMessages;