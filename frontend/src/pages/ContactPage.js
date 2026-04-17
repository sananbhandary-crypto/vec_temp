import React from 'react';
import { Link } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';
import '../App.css';

function ContactPage() {
  return (
    <div className="App">
      <AuthNavbar />
      <div className="landing-container">
        <div className="glass-card feature-card" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'left', padding: '2rem' }}>
          <h1 style={{ color: '#fff', marginBottom: '1rem' }}>Contact Us</h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '2rem' }}>
            We'd love to hear from you! Whether you have a question about features, pricing, or need technical support, 
            our team is ready to answer all your questions.
          </p>
          
          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
            <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>Email Support</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: '1.5' }}>
              If you have any issues or any suggestions for improvement, please feel free to send them to our support email:
            </p>
            <a href="mailto:support@aistylepredictor.com" style={{ color: '#a78bfa', textDecoration: 'none', fontSize: '1.1rem', fontWeight: 'bold' }}>
              support@aistylepredictor.com
            </a>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link to="/home" className="primary-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
