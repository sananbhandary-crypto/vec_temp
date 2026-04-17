import React from 'react';
import { Link } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';
import '../App.css';

function PrivacyPolicyPage() {
  return (
    <div className="App">
      <AuthNavbar />
      <div className="landing-container">
        <div className="glass-card feature-card" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'left', padding: '2rem' }}>
          <h1 style={{ color: '#fff', marginBottom: '1rem' }}>Privacy Policy</h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '1rem' }}>
            At AI Style Predictor, your privacy is our priority. This Privacy Policy outlines the types of personal information 
            we receive and collect when you use our services, and how we safeguard your information.
          </p>
          
          <h3 style={{ color: '#cbd5e1', marginTop: '1.5rem', marginBottom: '0.5rem' }}>1. Information We Collect</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            We collect the information you provide when creating an account, such as your name and email address. 
            We also analyze your fashion preferences and wishlist items to improve our machine learning models and 
            provide you with customized recommendations.
          </p>

          <h3 style={{ color: '#cbd5e1', marginTop: '1.5rem', marginBottom: '0.5rem' }}>2. How We Use Information</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Your data is strictly used to deliver and enhance our fashion prediction services. We do not sell your personal 
            information to third parties. We use secure servers and encryption to protect your data.
          </p>

          <h3 style={{ color: '#cbd5e1', marginTop: '1.5rem', marginBottom: '0.5rem' }}>3. Contact Us</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            If you have questions about this privacy policy, please contact us at support@aistylepredictor.com.
          </p>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <Link to="/home" className="primary-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicyPage;
