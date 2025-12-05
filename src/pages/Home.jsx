import React from 'react';

// Navigation and Layout Components
import Header from '../components/Header'; // Controls the unique menu slider
import Footer from '../components/Footer'; 
import ScrollOptimizer from '../components/ScrollOptimizer'; // The custom scroll button

// Redesigned Content Sections
import AboutSection from '../components/AboutSection';
import SkillsSection from '../components/SkillsSection';
import ProjectsSection from '../components/ProjectsSection';
import ContactSection from '../components/ContactSection';

const Home = () => {
  return (
    // 'app-container' class ensures full viewport height and theme background
    <div className="app-container"> 
      
      {/* 👑 UNIQUE HEADER IMPLEMENTATION 👑 
          Fixed, transparent header with menu toggle. */}
      <Header /> 
      
      {/* main tag for the website content */}
      <main className="content-wrap"> 
        
        {/* About/Hero Section (Node Theme) */}
        <AboutSection />
        
        {/* Skills Section (Knowledge Core) */}
        <SkillsSection />
        
        {/* Projects/Portfolio Section (Archive View) */}
        <ProjectsSection />
        
        {/* Contact Form Section (Protocol Initiator) */}
        <ContactSection />
      </main>
      
      {/* Footer Section (System Shutdown Log) */}
      <Footer />
      
      {/* Scroll Optimizer Button (Fixed) */}
      <ScrollOptimizer />
    </div>
  );
};

export default Home;