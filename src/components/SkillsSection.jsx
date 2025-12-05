import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

// Placeholder skills data
const defaultSkills = [
    { name: 'ReactJS', level: 95, id: 's1' },
    { name: 'Node.js', level: 85, id: 's2' },
    { name: 'Database', level: 75, id: 's3' },
];

const SkillsSection = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const skillsCollectionRef = collection(db, 'skills');

  useEffect(() => {
    const fetchSkills = async () => {
      // ... (fetch logic remains the same)
      try {
        const data = await getDocs(skillsCollectionRef);
        const fetchedSkills = data.docs
          .map(doc => ({ ...doc.data(), id: doc.id }))
          .sort((a, b) => b.level - a.level); 
          
        setSkills(fetchedSkills.length > 0 ? fetchedSkills : defaultSkills);
        setError(null);
      } catch (err) {
        console.error("Error fetching skills:", err);
        setError("Failed to load skills data. Displaying default capabilities map.");
        setSkills(defaultSkills); 
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  // Determine the icon and classification based on skill level
  const getSkillDisplay = (level) => {
    if (level >= 90) {
      return { icon: 'star-fill', type: 'skill-core', levelText: 'CORE COMPETENCE' };
    } else if (level >= 75) {
      return { icon: 'lightning-fill', type: 'skill-support', levelText: 'ADVANCED EXPERTISE' };
    } else {
      return { icon: 'arrow-right-short', type: 'skill-support', levelText: 'PROFICIENT' };
    }
  };


  if (loading) {
    return (
      <section id="skills" className="py-5 d-flex justify-content-center" style={{ minHeight: '50vh' }}>
        <div className="text-center">
          <Spinner animation="border" variant="info" className="mb-3" />
          <p className="mt-2 text-muted">Scanning Node Capabilities...</p>
        </div>
      </section>
    );
  }

  return (
    <section id="skills">
      <Container className="skill-grid-container">
        <h2 className="text-center mb-2 display-5 text-highlight">🛠️ KNOWLEDGE CORE DISPLAY</h2>
        <p className="text-center text-muted mb-5 code-font">// System Capabilities Mapped by Proficiency Level</p>
        
        {error && <Alert variant="warning" className="text-center bg-dark-secondary border-info">*{error}</Alert>}
        
        {skills.length === 0 ? (
          <p className="text-center lead text-muted">No capabilities registered yet. Add skills via Admin Dashboard.</p>
        ) : (
          <Row>
            {skills.map(skill => {
              const display = getSkillDisplay(skill.level);
              return (
                <Col xs={12} md={6} lg={4} key={skill.id} className="mb-4">
                  <Card className={`skill-tile ${display.type} shadow-lg border-0`}>
                    
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        {/* ICON */}
                        <i className={`bi bi-${display.icon} skill-level-icon`}></i>
                        {/* LEVEL */}
                        <span className="display-4 fw-bold" style={{ color: '#00bcd4', opacity: 0.8 }}>
                            {skill.level}
                            <span className="small text-muted">%</span>
                        </span>
                    </div>

                    {/* Skill Name */}
                    <h4 className="skill-name mb-1">{skill.name}</h4>
                    <p className="text-info small code-font mb-3">{display.levelText}</p>
                    
                    {/* Unique Feature: Command Line Data */}
                    <Card className="p-2 border-0 bg-dark-primary code-font small mt-2">
                        <span>{`> ACCESS_NODE: ${skill.name}`}</span>
                        <span className="text-muted">{`> STATUS: OK (v${(skill.level / 10).toFixed(1)})`}</span>
                    </Card>

                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Container>
    </section>
  );
};

export default SkillsSection;