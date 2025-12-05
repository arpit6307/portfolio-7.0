import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Image, Button, Spinner, Card } from 'react-bootstrap';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore'; // Import collection, getDocs
import { db } from '../firebase';

// Default placeholder data (used when data fetch fails)
const defaultPlaceholder = { 
    name: 'Digital Nomad', 
    title: 'Code Node v4.0', 
    about: "/* Initiating Profile Fetch */\n// Connection status: OFFLINE. Using local fallback data.\n// This is an advanced system map. My expertise nodes are currently floating. Click to connect.", 
    profileImageUrl: '' 
};

// Placeholder for skills if Firestore is empty (to prevent error)
const defaultSkills = [
    { name: 'React', level: 90, id: 's1' },
    { name: 'Firebase', level: 85, id: 's2' }
];


// Helper component for the floating skill nodes
const FloatingSkillNode = ({ skill, index }) => {
    // Determine random position for initial rendering (needs further positioning logic in a real-world project)
    const initialStyle = {
        top: `${30 + (index * 15) % 40}vh`,
        left: `${10 + (index * 10) % 70}vw`,
        animationDelay: `-${index * 2}s` // Stagger the animation start
    };

    return (
        <div 
            className="floating-skill-node d-none d-lg-flex" // Hide on mobile for better readability
            style={initialStyle}
        >
            <p className="p-0 m-0">{skill.name}<br/>({skill.level}%)</p>
        </div>
    );
}


const AboutSection = () => {
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]); // New state for skills data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const profileRef = doc(db, 'portfolio', 'profile');
  const skillsCollectionRef = collection(db, 'skills');

  useEffect(() => {
    const fetchAllData = async () => {
        let profileData = null;
        let skillsData = [];

        try {
            // 1. Fetch Profile
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists()) {
                profileData = profileSnap.data();
            } else {
                profileData = defaultPlaceholder;
            }

            // 2. Fetch Skills
            const skillsSnap = await getDocs(skillsCollectionRef);
            skillsData = skillsSnap.docs.map(doc => ({ ...doc.data(), id: doc.id }));
            if (skillsData.length === 0) {
                skillsData = defaultSkills;
            }

            setProfile(profileData);
            setSkills(skillsData);
            setError(null);
        } catch (err) {
            console.error("Error fetching data:", err);
            setError("Data retrieval failure. Check connection.");
            setProfile(defaultPlaceholder);
            setSkills(defaultSkills);
        } finally {
            setLoading(false);
        }
    };
    fetchAllData();
  }, []);

  // Show loader
  if (loading) {
    return (
      <section id="about" className="py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="text-center">
          <div className="spinner-border text-info mb-3" role="status"></div>
          <p className="mt-3 text-muted">Synchronizing data streams...</p>
        </div>
      </section>
    );
  }

  // Render Profile Content
  return (
    <section id="about">
      {/* Renders the floating skill nodes outside the main container for the effect */}
      {skills.slice(0, 5).map((skill, index) => (
          <FloatingSkillNode key={skill.id} skill={skill} index={index} />
      ))}

      <Container className="position-relative">
        <Row className="align-items-center">
          
          {/* 1. Left Column: Central Profile Node (40%) */}
          <Col xs={12} lg={5} className="text-center mb-5 mb-lg-0">
            <div className="profile-node mx-auto">
              {profile.profileImageUrl ? ( 
                <Image 
                  src={profile.profileImageUrl} 
                  fluid
                  className="profile-image-circle" 
                  style={{ width: '300px', height: '300px', objectFit: 'cover' }} 
                  alt="Profile Node" 
                />
              ) : (
                <div 
                  className="profile-image-circle d-flex align-items-center justify-content-center mx-auto"
                  style={{ width: '300px', height: '300px', background: '#333'}}
                >
                  <i className="bi bi-person-bounding-box text-light" style={{ fontSize: '6rem' }}></i>
                </div>
              )}
            </div>
            
            {/* Quick Stats/Links */}
            <div className="mt-4 code-font">
                <p className="mb-1 text-highlight">STATUS: ONLINE / AVAILABLE</p>
                <p className="mb-1">NODE ID: {profile.name.replace(/\s/g, '_').toLowerCase()}_v4.0</p>
                {error && <p className="text-danger small mt-2">*{error}</p>}
            </div>
          </Col>
          
          {/* 2. Right Column: Storytelling/Data Stream (60%) */}
          <Col xs={12} lg={7} className="data-stream-block">
            <h1 className="display-4 mb-4" style={{ fontWeight: 700 }}>
                Hi, I'm <span className="text-highlight">{profile.name}</span>!
            </h1>
            <h2 className="text-info mb-4 code-font lead">{profile.title}</h2>
            
            {/* The Code Block Storytelling Area */}
            <Card className="intro-text-block">
                {profile.about && profile.about.split('\n').map((paragraph, index) => (
                    <p className="code-font mb-2" key={index}>
                        {index > 0 && <span className="text-muted">//</span>} {paragraph}
                    </p>
                ))}
            </Card>
            
            {/* Call to Action Buttons */}
            <Button variant="primary" size="lg" href="#projects" className="mt-4 shadow-sm">
              <i className="bi bi-code-slash me-2"></i> Access Core Projects
            </Button>
            
            <Button variant="outline-info" size="lg" href="#skills" className="mt-4 ms-3 shadow-sm">
              <i className="bi bi-lightning-charge-fill me-2"></i> View Node Capabilities
            </Button>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default AboutSection;