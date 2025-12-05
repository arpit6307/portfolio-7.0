import React, { useState, useEffect } from 'react';
import { Form, Button, Alert, Card, ListGroup, InputGroup, Row, Col, Spinner, Image } from 'react-bootstrap';
// FIX: setDoc used for safe updates/creations
import { collection, getDocs, addDoc, deleteDoc, doc, setDoc } from 'firebase/firestore'; 
import { db } from '../../firebase';
import { uploadImageToCloudinary } from '../../utils/cloudinaryUpload'; 

const SkillsManager = () => {
  const [skills, setSkills] = useState([]);
  const [formData, setFormData] = useState({ name: '', level: 50, imageUrl: '' });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false); // State to manage Edit mode
  const [currentSkillId, setCurrentSkillId] = useState(null); // ID of the skill being edited
  
  const skillsCollectionRef = collection(db, 'skills');

  // 1. Fetch Skills (Read)
  const fetchSkills = async () => {
    setLoading(true);
    try {
      const data = await getDocs(skillsCollectionRef);
      // Sort by level (Highest first)
      const fetchedSkills = data.docs.map(doc => ({ ...doc.data(), id: doc.id }))
        .sort((a, b) => b.level - a.level);
        
      setSkills(fetchedSkills);
      setMessage({ type: 'info', text: 'LOG: Knowledge Graph nodes synchronized.' });
    } catch (err) {
      setMessage({ type: 'danger', text: 'ERROR: Failed to fetch Knowledge Nodes. Check DB.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  // --- CRUD FUNCTIONS ---

  // Handle Form Submission (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    let uploadedImageUrl = formData.imageUrl;
    const skillRef = currentSkillId ? doc(db, 'skills', currentSkillId) : null;

    if (!formData.name || formData.level < 1 || formData.level > 100) {
        setMessage({ type: 'warning', text: 'WARNING: Invalid parameters detected.' });
        setLoading(false);
        return;
    }

    // 1. Image Upload
    if (imageFile) {
        try {
            setMessage({ type: 'info', text: 'LOG: Asset upload protocol initiated...' });
            uploadedImageUrl = await uploadImageToCloudinary(imageFile); 
            setMessage({ type: 'success', text: 'LOG: Asset URL acquired from Cloudinary.' });
        } catch (err) {
            setLoading(false);
            setMessage({ type: 'danger', text: `ERROR: Image upload failed. Reason: ${err.message}` });
            return;
        }
    }

    // 2. Commit to Firestore
    try {
        const dataToCommit = { 
            name: formData.name, 
            level: parseInt(formData.level),
            imageUrl: uploadedImageUrl,
            // Add or keep the createdAt timestamp (important for sorting/uniqueness)
            createdAt: skillRef ? formData.createdAt : new Date()
        };

        if (isEditing && skillRef) {
            // Update Existing Node
            await setDoc(skillRef, dataToCommit, { merge: true }); // Safe Update
            setMessage({ type: 'success', text: `COMMAND SUCCESS: Node '${formData.name}' successfully reconfigured.` });
        } else {
            // Create New Node
            await addDoc(skillsCollectionRef, dataToCommit);
            setMessage({ type: 'success', text: `COMMAND SUCCESS: New Knowledge Node '${formData.name}' added.` });
        }
        
        // Reset state and re-fetch data
        resetForm();
        fetchSkills();
    } catch (err) {
        setMessage({ type: 'danger', text: 'ERROR: Firestore commit operation failed.' });
        console.error("Firestore Commit Error:", err);
    } finally {
        setLoading(false);
    }
  };

  // Set form fields for editing
  const handleEdit = (skill) => {
    setFormData({ 
        name: skill.name, 
        level: skill.level, 
        imageUrl: skill.imageUrl || '' 
    });
    setCurrentSkillId(skill.id);
    setIsEditing(true);
    setImageFile(null); // Clear file input preview
    setMessage({ type: 'info', text: `STATUS: Editing Node ID: ${skill.id}` });
  };
  
  // Delete Node
  const handleDelete = async (id, name) => {
    if (window.confirm(`WARNING: Initiate deletion protocol for node: ${name}?`)) {
      try {
        const skillDoc = doc(db, 'skills', id);
        await deleteDoc(skillDoc);
        setMessage({ type: 'success', text: `COMMAND SUCCESS: Node '${name}' successfully purged.` });
        fetchSkills();
      } catch (err) {
        setMessage({ type: 'danger', text: 'ERROR: Deletion protocol failed.' });
      }
    }
  };

  // Reset form to Create mode
  const resetForm = () => {
    setFormData({ name: '', level: 50, imageUrl: '' });
    setImageFile(null);
    setIsEditing(false);
    setCurrentSkillId(null);
    setMessage('');
  };


  return (
    <Card className="p-0 border-0 module-card">
        <div className="p-4 bg-dark-secondary border-bottom border-muted">
            <h4 className="text-highlight code-font mb-1">// EXECUTE: CONFIGURE KNOWLEDGE GRAPH</h4>
            <p className="text-muted small code-font">-- Manage and commit skill nodes and asset links --</p>
        </div>

        <div className="p-4 bg-dark-primary">
            {/* Status Log */}
            {message && <Alert variant={message.type} className="code-font border-info">{message.text}</Alert>}

            {/* --- 1. COMMIT FORM (Create/Edit) --- */}
            <Card className="p-4 bg-dark-tertiary border-info border-3 mb-4">
                <h5 className="text-light code-font mb-3">
                    {isEditing ? 'UPDATE NODE PARAMETERS' : 'CREATE NEW KNOWLEDGE NODE'}
                </h5>
                
                <Form onSubmit={handleSubmit}>
                    <Row>
                        {/* Input 1: Skill Name */}
                        <Col lg={4} className="mb-3">
                            <Form.Label className="code-font">Skill::Name</Form.Label>
                            <Form.Control type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="e.g., React, Python" className="form-control-command" />
                        </Col>
                        
                        {/* Input 2: Level */}
                        <Col lg={3} className="mb-3">
                            <Form.Label className="code-font">Skill::Level (0-100)</Form.Label>
                            <Form.Control type="number" value={formData.level} onChange={(e) => setFormData({...formData, level: parseInt(e.target.value)})} min="0" max="100" required className="form-control-command" />
                        </Col>

                        {/* Input 3: Image Upload */}
                        <Col lg={5} className="mb-3">
                            <Form.Label className="code-font">Asset::Icon (Cloudinary)</Form.Label>
                            <InputGroup>
                                <Form.Control type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="form-control-command" />
                                
                                {/* Preview / Status */}
                                <InputGroup.Text className="bg-dark-primary border-info text-info">
                                    {(formData.imageUrl || imageFile) ? <i className="bi bi-image-fill"></i> : <i className="bi bi-x-circle"></i>}
                                </InputGroup.Text>
                            </InputGroup>
                            
                            {/* Display current asset if editing */}
                            {(formData.imageUrl && !imageFile) && (
                                <Image src={formData.imageUrl} rounded style={{width: '30px', height: '30px', objectFit: 'cover'}} className="mt-2 border border-info" />
                            )}
                        </Col>
                    </Row>
                    
                    {/* Action Buttons */}
                    <div className="d-flex justify-content-between mt-3">
                        <Button disabled={loading} className="btn-primary" type="submit">
                            <i className={`bi bi-${isEditing ? 'pencil-square' : 'plus-circle'} me-2`}></i>
                            {loading ? 'COMMITTING...' : (isEditing ? 'SAVE CONFIGURATION' : 'CREATE NEW NODE')}
                        </Button>
                        
                        {isEditing && (
                            <Button variant="outline-danger" onClick={resetForm} className="code-font">
                                <i className="bi bi-x-circle me-2"></i> CANCEL EDIT
                            </Button>
                        )}
                    </div>
                </Form>
            </Card>

            {/* --- 2. CURRENT GRAPH NODES LIST --- */}
            <h5 className="text-highlight code-font mt-5">// CURRENT KERNEL NODES ({skills.length})</h5>
            
            {loading ? <p className="code-font text-info">Retrieving nodes...</p> : (
                <ListGroup className="mt-3">
                    {skills.map((skill) => (
                        <ListGroup.Item key={skill.id} className="d-flex justify-content-between align-items-center bg-dark-secondary text-light border-info mb-2 rounded">
                            
                            {/* Display Name and Level */}
                            <div className="d-flex align-items-center">
                                {skill.imageUrl && <Image src={skill.imageUrl} rounded className="me-3" style={{width: '40px', height: '40px', objectFit: 'cover', border: '1px solid #00bcd4'}} />}
                                <div className="code-font">
                                    <strong>{skill.name}</strong> 
                                    <span className="text-muted ms-3">Level: {skill.level}%</span>
                                </div>
                            </div>
                            
                            {/* Action Buttons: Edit and Delete */}
                            <div>
                                <Button variant="outline-info" size="sm" onClick={() => handleEdit(skill)} className="me-2">
                                    <i className="bi bi-pencil-square"></i> Edit
                                </Button>
                                <Button variant="danger" size="sm" onClick={() => handleDelete(skill.id, skill.name)}>
                                    <i className="bi bi-trash-fill"></i> Delete
                                </Button>
                            </div>
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            )}
        </div>
    </Card>
  );
};

export default SkillsManager;