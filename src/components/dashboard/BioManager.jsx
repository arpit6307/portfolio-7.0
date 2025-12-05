import React, { useState, useEffect } from 'react';
import { Form, Button, Alert, Card, Spinner, Image, InputGroup, Row, Col } from 'react-bootstrap';
// Use setDoc instead of updateDoc for safe create/update operations
import { doc, getDoc, setDoc } from 'firebase/firestore'; 
import { db } from '../../firebase';
import { uploadImageToCloudinary } from '../../utils/cloudinaryUpload'; 

// Default data structure for clean state handling
const initialBioData = { name: '', title: '', about: '', profileImageUrl: '' };

const BioManager = () => {
  const [bioData, setBioData] = useState(initialBioData);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isFetching, setIsFetching] = useState(true); 

  const profileRef = doc(db, 'portfolio', 'profile');

  // --- Data Fetching (Read) ---
  useEffect(() => {
    const fetchBio = async () => {
      try {
        const docSnap = await getDoc(profileRef);
        if (docSnap.exists()) {
          setBioData(docSnap.data());
        } else {
            setBioData(initialBioData);
        }
      } catch (err) {
        setMessage({ type: 'danger', text: 'ERROR: Database connection failed. Cannot fetch initial data.' });
        console.error("Error fetching bio data:", err);
      } finally {
        setIsFetching(false);
      }
    };
    fetchBio();
  }, []);

  // --- Data Submission (Write) ---
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    let newImageUrl = bioData.profileImageUrl;

    // 1. Handle Image Upload using Cloudinary
    if (imageFile) {
        try {
            setMessage({ type: 'info', text: 'LOG: Image upload protocol initiated... Status: SYNCHRONIZING' });
            newImageUrl = await uploadImageToCloudinary(imageFile); 
            setMessage({ type: 'success', text: 'LOG: Image upload complete. URL acquired.' });
        } catch (err) {
            setLoading(false);
            setMessage({ type: 'danger', text: `ERROR: Image upload failed. Reason: ${err.message}` });
            return;
        }
    }

    // 2. Update Firestore (Using setDoc with merge: true)
    try {
      await setDoc(profileRef, { 
          ...bioData, 
          profileImageUrl: newImageUrl 
      }, { merge: true }); // <--- SAFE UPDATE
      
      setBioData(prev => ({ ...prev, profileImageUrl: newImageUrl })); 
      setMessage({ type: 'success', text: 'COMMAND SUCCESS: Profile data successfully committed to kernel.' });
    } catch (err) {
      setMessage({ type: 'danger', text: 'ERROR: Firestore write operation failed. Check permissions.' });
      console.error("Firestore Write Error:", err);
    } finally {
      setLoading(false);
      setImageFile(null); // Clear file input
    }
  };

  if (isFetching) {
    return (
        <Card className="p-5 text-center bg-dark-secondary text-light">
            <Spinner animation="border" variant="info" className="mb-3" />
            <p className="code-font">SYNCHRONIZING: Loading initial profile data...</p>
        </Card>
    );
  }

  // --- Render Configuration Terminal ---
  return (
    <Card className="p-0 border-0 module-card">
      <div className="p-4 bg-dark-secondary">
        <h4 className="text-highlight code-font mb-1">// EXECUTE: CONFIGURE PROFILE NODE</h4>
        <p className="text-muted small code-font">-- Modify main identification parameters (name, title, bio, image URL) --</p>
      </div>

      <div className="p-4 bg-dark-primary">
        {message && <Alert variant={message.type} className="code-font border-info">{message.text}</Alert>}

        <Form onSubmit={handleUpdate}>
          <Row>
            {/* LEFT COLUMN: Input Fields (60%) */}
            <Col lg={7}>
              
              {/* Input: Name */}
              <Form.Group id="name" className="mb-3">
                <Form.Label className="code-font">Parameter::ID_NAME</Form.Label>
                <InputGroup>
                    <InputGroup.Text className="bg-dark-tertiary border-info text-info"><i className="bi bi-person-badge-fill"></i></InputGroup.Text>
                    <Form.Control type="text" value={bioData.name} onChange={(e) => setBioData({...bioData, name: e.target.value})} required className="form-control-command" />
                </InputGroup>
              </Form.Group>
              
              {/* Input: Title/Designation */}
              <Form.Group id="title" className="mb-3">
                <Form.Label className="code-font">Parameter::ID_TITLE</Form.Label>
                 <InputGroup>
                    <InputGroup.Text className="bg-dark-tertiary border-info text-info"><i className="bi bi-code-slash"></i></InputGroup.Text>
                    <Form.Control type="text" value={bioData.title} onChange={(e) => setBioData({...bioData, title: e.target.value})} required className="form-control-command" />
                 </InputGroup>
              </Form.Group>

              {/* Input: About Me */}
              <Form.Group id="about" className="mb-4">
                <Form.Label className="code-font">Parameter::BIO_ABSTRACT</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={6} 
                  value={bioData.about} 
                  onChange={(e) => setBioData({...bioData, about: e.target.value})} 
                  required
                  className="form-control-command"
                />
              </Form.Group>
              
              {/* Input: Image File Upload */}
              <Form.Group id="profileImage" className="mb-4">
                <Form.Label className="code-font">Parameter::ASSET_UPLOAD</Form.Label>
                <Form.Control 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0])} 
                  className="form-control-command"
                />
              </Form.Group>

            </Col>
            
            {/* RIGHT COLUMN: Real-time Output/Preview (40%) */}
            <Col lg={5}>
                <Card className="p-3 bg-dark-tertiary border-info border-3">
                    <h6 className="text-highlight code-font mb-3">// OUTPUT: LIVE DATA STREAM</h6>
                    
                    {/* Image Preview */}
                    <div className="text-center mb-3">
                        {(bioData.profileImageUrl || imageFile) ? (
                            <Image 
                                src={imageFile ? URL.createObjectURL(imageFile) : bioData.profileImageUrl} 
                                alt="Profile Preview" 
                                roundedCircle
                                style={{maxWidth: '150px', height: '150px', objectFit: 'cover', border: '4px solid #00bcd4'}}
                            />
                        ) : (
                            <div className="text-muted code-font">Asset not loaded.</div>
                        )}
                    </div>
                    
                    {/* JSON Data Visualization */}
                    <pre className="code-font small mt-3 p-2 border-top border-muted text-wrap">
                        {`{
  "node": "profile",
  "name": "${bioData.name || 'NULL'}",
  "title": "${bioData.title || 'NULL'}",
  "asset_status": "${imageFile ? 'AWAITING_UPLOAD' : 'SYNCED'}",
  "image_url_status": "${bioData.profileImageUrl ? 'ACTIVE' : 'INACTIVE'}"
}`}
                    </pre>
                </Card>
            </Col>
          </Row>
          
          {/* Submit Button - Full Width Footer */}
          <div className="w-100 border-top border-muted pt-4 mt-4">
              <Button disabled={loading} className="btn-primary btn-lg" type="submit">
                <i className={`bi bi-save-fill me-2`}></i>
                {loading ? 'EXECUTING WRITE COMMAND...' : 'COMMIT CHANGES TO KERNEL'}
              </Button>
          </div>
        </Form>
      </div>
    </Card>
  );
};

export default BioManager;