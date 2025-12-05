import React, { useState, useEffect } from 'react';
import { Form, Button, Alert, Card, Row, Col, ListGroup, Spinner, Image, InputGroup } from 'react-bootstrap';
// Use setDoc for safe updates/creations
import { collection, getDocs, addDoc, deleteDoc, doc, query, orderBy, setDoc } from 'firebase/firestore'; 
import { db } from '../../firebase';
import { uploadImageToCloudinary } from '../../utils/cloudinaryUpload'; 

// Default project structure
const initialProjectData = { title: '', description: '', githubLink: '', liveLink: '', imageURL: '' };

const ProjectsManager = () => {
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState(initialProjectData);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false); // State to manage Edit mode
  const [currentProjectId, setCurrentProjectId] = useState(null); // ID of the project being edited
  
  const projectsCollectionRef = collection(db, 'projects');

  // 1. Fetch Projects (Read)
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const q = query(projectsCollectionRef, orderBy('createdAt', 'desc'));
      const data = await getDocs(q);
      const fetchedProjects = data.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        
      setProjects(fetchedProjects);
      setMessage({ type: 'info', text: 'LOG: Project Archives synchronized.' });
    } catch (err) {
      setMessage({ type: 'danger', text: 'ERROR: Failed to fetch Project Archives. Check DB.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // --- CRUD FUNCTIONS ---

  // Handle Form Submission (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    let uploadedImageUrl = formData.imageURL;
    const projectRef = currentProjectId ? doc(db, 'projects', currentProjectId) : null;

    if (!formData.title || !formData.description) {
        setMessage({ type: 'warning', text: 'WARNING: Title and description are mandatory.' });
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
            ...formData, 
            imageURL: uploadedImageUrl,
            // Only set createdAt on creation, otherwise reuse existing one
            createdAt: projectRef ? formData.createdAt : new Date() 
        };

        if (isEditing && projectRef) {
            // Update Existing Archive
            await setDoc(projectRef, dataToCommit, { merge: true }); // Safe Update
            setMessage({ type: 'success', text: `COMMAND SUCCESS: Project '${formData.title}' successfully reconfigured.` });
        } else {
            // Create New Archive
            await addDoc(projectsCollectionRef, dataToCommit);
            setMessage({ type: 'success', text: `COMMAND SUCCESS: New Project Archive '${formData.title}' added.` });
        }
        
        // Reset state and re-fetch data
        resetForm();
        fetchProjects();
    } catch (err) {
        setMessage({ type: 'danger', text: 'ERROR: Firestore commit operation failed.' });
        console.error("Firestore Commit Error:", err);
    } finally {
        setLoading(false);
    }
  };

  // Set form fields for editing
  const handleEdit = (project) => {
    setFormData({ 
        title: project.title, 
        description: project.description,
        githubLink: project.githubLink || '',
        liveLink: project.liveLink || '',
        imageURL: project.imageURL || '', // Load current image URL
        createdAt: project.createdAt // Keep original timestamp
    });
    setCurrentProjectId(project.id);
    setIsEditing(true);
    setImageFile(null); // Clear file input preview
    setMessage({ type: 'info', text: `STATUS: Editing Archive ID: ${project.id}` });
  };
  
  // Delete Node
  const handleDelete = async (id, name) => {
    if (window.confirm(`WARNING: Initiate deletion protocol for archive: ${name}?`)) {
      try {
        const projectDoc = doc(db, 'projects', id);
        await deleteDoc(projectDoc);
        // Note: Cloudinary asset deletion would require server-side logic, omitted here.
        
        setMessage({ type: 'success', text: `COMMAND SUCCESS: Archive '${name}' successfully purged.` });
        fetchProjects();
      } catch (err) {
        setMessage({ type: 'danger', text: 'ERROR: Deletion protocol failed.' });
        console.error("Delete Error:", err);
      }
    }
  };

  // Reset form to Create mode
  const resetForm = () => {
    setFormData(initialProjectData);
    setImageFile(null);
    setIsEditing(false);
    setCurrentProjectId(null);
    setMessage('');
  };


  return (
    <Card className="p-0 border-0 module-card">
        <div className="p-4 bg-dark-secondary border-bottom border-muted">
            <h4 className="text-highlight code-font mb-1">// EXECUTE: CONFIGURE PROJECT ARCHIVES</h4>
            <p className="text-muted small code-font">-- Manage and commit full project archive metadata --</p>
        </div>

        <div className="p-4 bg-dark-primary">
            {/* Status Log */}
            {message && <Alert variant={message.type} className="code-font border-info">{message.text}</Alert>}

            {/* --- 1. COMMIT FORM (Create/Edit) --- */}
            <Card className="p-4 bg-dark-tertiary border-info border-3 mb-4">
                <h5 className="text-light code-font mb-3">
                    {isEditing ? `UPDATE ARCHIVE: ${formData.title}` : 'CREATE NEW PROJECT ARCHIVE'}
                </h5>
                
                <Form onSubmit={handleSubmit}>
                    <Row>
                        {/* Input 1: Project Title */}
                        <Col lg={6} className="mb-3">
                            <Form.Label className="code-font">Archive::Title</Form.Label>
                            <Form.Control type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required className="form-control-command" placeholder="e.g., DevSphere Main App" />
                        </Col>
                        
                        {/* Input 2: Live Link */}
                        <Col lg={6} className="mb-3">
                            <Form.Label className="code-font">Archive::Link_Live</Form.Label>
                            <Form.Control type="url" value={formData.liveLink} onChange={(e) => setFormData({...formData, liveLink: e.target.value})} className="form-control-command" placeholder="https://" />
                        </Col>
                    </Row>
                    <Row>
                        {/* Input 3: GitHub Link */}
                         <Col lg={6} className="mb-3">
                            <Form.Label className="code-font">Archive::Link_Source</Form.Label>
                            <Form.Control type="url" value={formData.githubLink} onChange={(e) => setFormData({...formData, githubLink: e.target.value})} className="form-control-command" placeholder="https://" />
                        </Col>

                        {/* Input 4: Image Upload */}
                        <Col lg={6} className="mb-3">
                            <Form.Label className="code-font">Asset::Thumbnail (Cloudinary)</Form.Label>
                            <InputGroup>
                                <Form.Control type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="form-control-command" />
                                <InputGroup.Text className="bg-dark-primary border-info text-info">
                                    {(formData.imageURL || imageFile) ? <i className="bi bi-image-fill"></i> : <i className="bi bi-x-circle"></i>}
                                </InputGroup.Text>
                            </InputGroup>
                            {/* Display current asset if editing */}
                            {(formData.imageURL && !imageFile) && (
                                <Image src={formData.imageURL} thumbnail style={{width: '60px', height: '40px', objectFit: 'cover'}} className="mt-2 border border-info" />
                            )}
                        </Col>
                    </Row>

                    {/* Input 5: Description */}
                    <Form.Group id="description" className="mb-4">
                        <Form.Label className="code-font">Archive::Abstract_Description</Form.Label>
                        <Form.Control as="textarea" rows={4} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required className="form-control-command" placeholder="Brief summary of the project and technologies used." />
                    </Form.Group>
                    
                    {/* Action Buttons */}
                    <div className="d-flex justify-content-between mt-3">
                        <Button disabled={loading} className="btn-primary" type="submit">
                            <i className={`bi bi-${isEditing ? 'save-fill' : 'folder-plus'} me-2`}></i>
                            {loading ? 'COMMITTING...' : (isEditing ? 'SAVE ARCHIVE CHANGES' : 'CREATE NEW ARCHIVE')}
                        </Button>
                        
                        {isEditing && (
                            <Button variant="outline-danger" onClick={resetForm} className="code-font">
                                <i className="bi bi-x-circle me-2"></i> CANCEL EDIT
                            </Button>
                        )}
                    </div>
                </Form>
            </Card>

            {/* --- 2. CURRENT ARCHIVES LIST --- */}
            <h5 className="text-highlight code-font mt-5">// ACTIVE PROJECT ARCHIVES ({projects.length})</h5>
            
            {loading ? <p className="code-font text-info">Retrieving archive data...</p> : (
                <ListGroup className="mt-3">
                    {projects.map((project) => (
                        <ListGroup.Item key={project.id} className="d-flex justify-content-between align-items-center bg-dark-secondary text-light border-info mb-2 rounded">
                            
                            {/* Display Thumbnail, Name and Links */}
                            <div className="d-flex align-items-center flex-grow-1">
                                {project.imageURL && <Image src={project.imageURL} thumbnail className="me-3" style={{width: '60px', height: '40px', objectFit: 'cover', border: '1px solid #00bcd4'}} />}
                                <div className="code-font">
                                    <strong>{project.title}</strong> 
                                    <span className="text-muted ms-3 small d-none d-md-inline">Link Status: {project.liveLink ? 'LIVE' : 'N/A'}</span>
                                </div>
                            </div>
                            
                            {/* Action Buttons: Edit and Delete */}
                            <div>
                                <Button variant="outline-info" size="sm" onClick={() => handleEdit(project)} className="me-2">
                                    <i className="bi bi-pencil-square"></i> Edit
                                </Button>
                                <Button variant="danger" size="sm" onClick={() => handleDelete(project.id, project.title)}>
                                    <i className="bi bi-trash-fill"></i> Purge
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

export default ProjectsManager;