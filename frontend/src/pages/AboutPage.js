import React from 'react';
import { Link } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';
import '../App.css';

function AboutPage() {
  return (
    <div className="App">
      <AuthNavbar />
      <div className="landing-container">
        <div className="glass-card feature-card" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'left', padding: '2rem' }}>
          <h1 style={{ color: '#fff', marginBottom: '1rem' }}>About Us</h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Welcome to AI Style Predictor! We are a cutting-edge fashion platform powered by advanced machine learning. 
            Our mission is to empower your fashion choices by providing personalized, smart outfit suggestions. 
            Whether you're looking for formal wear or casual styles, our ML-based predictor analyzes your unique taste 
            to offer the best recommendations tailored just for you.
          </p>
          <br />
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Our team of fashion enthusiasts and data scientists work tirelessly to ensure that our models are always up-to-date 
            with the latest trends, bringing you real-time analysis and diverse style categories.
          </p>
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <Link to="/home" className="primary-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AboutPage;
