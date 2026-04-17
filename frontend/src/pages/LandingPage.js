import React from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../AI_Style_Logo.png"; // Assuming logo is in src/

function LandingPage() {
  const navigate = useNavigate();

  const handleTryItNow = (e) => {
    e.preventDefault();
    alert("Please Login / Signup");
    navigate("/login");
  };

  const features = [
    {
      title: "Personalized Recommendations",
      description: "Our ML analyzes your unique style preferences to recommend clothes that fit your taste perfectly."
    },
    {
      title: "Smart Price Estimates",
      description: "Get accurate estimations for your preferred clothing categories based on real-time data."
    },
    {
      title: "Diverse Style Categories",
      description: "From formal to casual wear, explore options suited for every season and occasion."
    },
    {
      title: "Real-time Analysis",
      description: "Instantly process your inputs to discover the best fashion tiers tailored to your needs."
    }
  ];

  return (
    <div className="App">
      <nav className="navbar">
        <div className="nav-brand">
          <img src={logo} alt="Style ML Based Logo" className="nav-logo" style={{ height: "45px", filter: 'invert(1) brightness(2)' }} />
        </div>
        <div className="nav-auth">
          <Link to="/login" className="nav-btn login-btn">Login</Link>
          <Link to="/signup" className="nav-btn signup-btn">Sign Up</Link>
        </div>
      </nav>

      <div className="landing-container">
        <header className="hero-section">
          <div className="hero-content glass-card">
            <h1>Your ML Based Personal Stylist</h1>
            <p className="hero-objective">
              Empowering your fashion choices with cutting-edge machine learning.
              Get tailored clothing recommendations based on your unique profile.
            </p>
            <div className="hero-actions">
              <button onClick={handleTryItNow} className="primary-btn" style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                Try It Now
              </button>
            </div>
          </div>
        </header>

        <section className="features-section">
          <h2 className="section-title">Why Choose Style Predictor?</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card glass-card">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default LandingPage;
