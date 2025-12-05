import React, { useState } from 'react';
import { Container, Button, Alert, Card, Row, Col, Nav, Offcanvas } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';

// Import Manager Components (Modules)
import BioManager from '../components/dashboard/BioManager';
import SkillsManager from '../components/dashboard/SkillsManager';
import ProjectsManager from '../components/dashboard/ProjectsManager';
import ContactMessages from '../components/dashboard/ContactMessages';

// Mapping modules for the side panel menu
const modules = [
    { key: 'bio', title: '01. PROFILE_NODE', icon: 'person-fill' },
    { key: 'skills', title: '02. KERNEL_CAPABILITIES', icon: 'tools' },
    { key: 'projects', title: '03. ARCHIVE_MANAGEMENT', icon: 'code-square' },
    { key: 'messages', title: '04. INCOMING_PROTOCOLS', icon: 'envelope-fill' },
];

const AdminDashboard = () => {
    const [activeKey, setActiveKey] = useState(modules[0].key); 
    const [showMenu, setShowMenu] = useState(false); 
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [error, setError] = useState('');

    const handleCloseMenu = () => setShowMenu(false);
    const handleShowMenu = () => setShowMenu(true);

    const handleModuleChange = (key) => {
        setActiveKey(key);
        handleCloseMenu(); // Close the menu immediately after selection
    };

    const renderModule = () => {
        switch (activeKey) {
            case 'bio':
                return <BioManager />;
            case 'skills':
                return <SkillsManager />;
            case 'projects':
                return <ProjectsManager />;
            case 'messages':
                return <ContactMessages />;
            default:
                return <Alert variant="warning">Module not found.</Alert>;
        }
    };

    // FIX: Logout logic remains the same (redirects to home)
    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/', { replace: true }); 
        } catch (e) {
            console.error("Logout Error:", e);
            setError('System Error: Failed to log out.');
        }
    };

    return (
        <Container fluid className="node-command-center p-0">
            {/* Top Command Header Bar (Simplified) */}
            <div className="command-header p-3 d-flex justify-content-between align-items-center">
                
                {/* 1. Mobile Menu Toggle Button (Hamburger Icon) */}
                <Button 
                    variant="outline-info" 
                    size="sm" 
                    onClick={handleShowMenu} 
                    className="me-3"
                >
                    <i className="bi bi-list fs-5"></i>
                </Button>
                
                <h4 className="text-info code-font mb-0 flex-grow-1">
                    <i className="bi bi-cpu-fill me-2"></i> 
                    DEPSPHERE NODE COMMAND CENTER
                </h4>
                
                <span className="text-muted small code-font d-none d-md-block">
                    Logged as: {currentUser?.email}
                </span>
                
                {/* 2. Desktop/Large Screen Shutdown Button (Optional, retained for desktop UX) */}
                 <Button 
                    variant="danger" 
                    size="sm" 
                    onClick={handleLogout} 
                    className="btn-logout ms-3 d-none d-md-block"
                >
                    <i className="bi bi-power me-2"></i> SHUTDOWN
                </Button>
            </div>

            {/* Main Content Area: Side Menu and Module View */}
            <Row className="g-0 main-dashboard-row">
                
                {/* 3. Side Panel Navigation (DESKTOP VIEW) */}
                <Col md={3} className="sidebar-menu p-3 d-none d-md-block">
                    <h5 className="text-highlight code-font mt-3 mb-4">// MODULE MAP</h5>
                    
                    <Nav variant="pills" className="flex-column module-nav">
                        {modules.map((module) => (
                            <Nav.Item key={module.key}>
                                <Nav.Link
                                    eventKey={module.key}
                                    onClick={() => handleModuleChange(module.key)}
                                    active={activeKey === module.key}
                                    className="module-link code-font"
                                >
                                    <i className={`bi bi-${module.icon} me-3`}></i>
                                    {module.title}
                                </Nav.Link>
                            </Nav.Item>
                        ))}
                    </Nav>
                    {/* Add Desktop Shutdown Link/Button to sidebar footer if desired */}
                </Col>

                {/* 4. Module Content Area */}
                <Col xs={12} md={9} className="module-content p-4">
                    {error && <Alert variant="danger" className="code-font">{error}</Alert>}
                    
                    <Card className="p-0 border-0 shadow-lg module-card">
                        <Card.Body className="p-0">
                            {renderModule()}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            
            {/* -------------------- MOBILE SLIDER MENU (Offcanvas) -------------------- */}
            <Offcanvas 
                show={showMenu} 
                onHide={handleCloseMenu} 
                placement="start" 
                className="bg-dark-tertiary text-light command-slider" // Use custom class
            >
                <Offcanvas.Header closeButton closeVariant="white" className="border-bottom border-info">
                    <Offcanvas.Title className="text-highlight code-font">
                        // ACCESS MODULES
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body className="d-flex flex-column p-0">
                     <Nav variant="pills" className="flex-column module-nav p-3 flex-grow-1">
                        {modules.map((module) => (
                            <Nav.Item key={module.key}>
                                <Nav.Link
                                    eventKey={module.key}
                                    onClick={() => handleModuleChange(module.key)} 
                                    active={activeKey === module.key}
                                    className="module-link code-font fs-5" // Larger font for mobile
                                >
                                    <i className={`bi bi-${module.icon} me-3`}></i>
                                    {module.title}
                                </Nav.Link>
                            </Nav.Item>
                        ))}
                    </Nav>
                    
                    {/* 5. Shutdown Button Moved to Slider Menu Footer */}
                    <div className="p-3 border-top border-muted">
                         <Button 
                            variant="danger" 
                            onClick={handleLogout} 
                            className="btn-logout w-100 btn-lg"
                        >
                            <i className="bi bi-power me-2"></i> SHUTDOWN NODE ACCESS
                        </Button>
                    </div>
                </Offcanvas.Body>
            </Offcanvas>

            {/* Fixed Footer Log */}
             <div className="command-footer p-2 text-center code-font small">
                 SYSTEM LOG: EXECUTION COMPLETE. AWAITING NEW COMMAND.
             </div>

        </Container>
    );
};

export default AdminDashboard;