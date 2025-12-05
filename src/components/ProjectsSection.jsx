import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Image } from 'react-bootstrap';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

const ProjectsSection = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const projectsCollectionRef = collection(db, 'projects');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const q = query(projectsCollectionRef, orderBy('createdAt', 'desc'));
        const data = await getDocs(q);
        
        const fetchedProjects = data.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setProjects(fetchedProjects);
        setError(null);
      } catch (err) {
        console.error("Error fetching projects:", err);
        setError("Failed to load project archives.");
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) {
    return (
      <section id="projects" className="py-5 d-flex justify-content-center" style={{ minHeight: '50vh' }}>
        <div className="text-center">
          <Spinner animation="border" variant="info" className="mb-3" />
          <p className="mt-2 text-muted">Retrieving project archives...</p>
        </div>
      </section>
    );
  }

  return (
    <section id="projects">
      <Container>
        <h2 className="text-center mb-2 display-5 text-highlight">💾 PROJECT ARCHIVES VIEW</h2>
        <p className="text-center text-muted mb-5 code-font">// Executing Command: list_archived_projects --all</p>
        
        {error && <p className="text-danger text-center mb-4">*{error}</p>}
        
        {projects.length === 0 ? (
          <p className="text-center lead text-muted">No archives found. Please add projects via Admin Dashboard.</p>
        ) : (
          <Row>
            {projects.map((project, index) => (
              <Col xs={12} className="mb-4" key={project.id}>
                {/* Horizontal Card Layout */}
                <Card className="project-card-archive shadow-lg">
                  <Row className="g-0">
                    
                    {/* Project Thumbnail (40% width on Desktop) */}
                    <Col md={5} className="d-none d-md-block">
                        {project.imageURL && (
                            <div className="project-thumbnail-wrapper">
                                <Image 
                                    src={project.imageURL} 
                                    className="project-thumbnail"
                                    alt={`Thumbnail for ${project.title}`}
                                />
                            </div>
                        )}
                    </Col>
                    
                    {/* Project Data/Terminal Output (60% width) */}
                    <Col xs={12} md={7}>
                      <div className="project-content-wrapper">
                        
                        <h4 className="card-title text-highlight mb-3">{project.title}</h4>
                        
                        {/* Terminal Style Output */}
                        <div className="terminal-output">
                            
                            <p className="project-description-line mb-2">
                                <span className="command-prompt">OUTPUT:</span> {project.description?.substring(0, 150)}...
                            </p>
                            
                            <p className="project-description-line mb-2">
                                <span className="command-prompt">STATUS:</span> ARCHIVE_READY_V{index + 1}.0
                            </p>
                            
                            {/* Buttons */}
                            <div className="project-buttons">
                                {project.liveLink && (
                                    <Button 
                                        variant="primary" 
                                        href={project.liveLink} 
                                        target="_blank" 
                                        className="me-3"
                                    >
                                        <i className="bi bi-box-arrow-up-right me-1"></i> Live Access
                                    </Button>
                                )}
                                {project.githubLink && (
                                    <Button 
                                        variant="outline-info" 
                                        href={project.githubLink} 
                                        target="_blank"
                                    >
                                        <i className="bi bi-github me-1"></i> View Source
                                    </Button>
                                )}
                            </div>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </section>
  );
};

export default ProjectsSection;