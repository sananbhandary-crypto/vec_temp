import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AuthNavbar from "../components/AuthNavbar";
import "../App.css";

function HomePage() {
  const [userName, setUserName] = useState("Fashion Icon");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user && user.name) {
      setUserName(user.name);
    }
  }, []);

  const actionCards = [
    {
      title: "Predict Style",
      desc: "Get personalized ML Based fashion recommendations based on your preferences.",
      icon: "✨",
      path: "/predict",
      color: "rgba(192, 132, 252, 0.1)",
      border: "rgba(192, 132, 252, 0.3)"
    },
    {
      title: "My Wishlist",
      desc: "View, manage, and curate your top saved fashion combinations.",
      icon: "❤️",
      path: "/wishlist",
      color: "rgba(244, 114, 182, 0.1)",
      border: "rgba(244, 114, 182, 0.3)"
    },
    {
      title: "Prediction History",
      desc: "Look back at all the styles you've previously analyzed.",
      icon: "📜",
      path: "/history",
      color: "rgba(96, 165, 250, 0.1)",
      border: "rgba(96, 165, 250, 0.3)"
    },
    {
      title: "Analytics Report",
      desc: "Review machine learning performance and your personal style trends.",
      icon: "📊",
      path: "/report",
      color: "rgba(52, 211, 153, 0.1)",
      border: "rgba(52, 211, 153, 0.3)"
    }
  ];

  return (
    <div className="App">
      <AuthNavbar />

      <div className="landing-container" style={{ paddingTop: '0' }}>
        <div className="header-section" style={{ marginBottom: "3rem", textAlign: "left", alignItems: "flex-start" }}>
          <h2>Welcome back, {userName}! </h2>
          <p>What would you like to explore today?</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
          {actionCards.map((card, idx) => (
            <Link to={card.path} key={idx} style={{ textDecoration: 'none' }}>
              <div
                className="glass-card feature-card"
                style={{
                  background: card.color,
                  border: `1px solid ${card.border}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center"
                }}
              >
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>{card.icon}</div>
                <h3 style={{ color: "var(--text-primary)", fontSize: "1.5rem", marginBottom: "0.5rem" }}>{card.title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>{card.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <marquee behavior="scroll" direction="left" scrollamount="8" style={{ background: '#1e293b', color: '#fff', padding: '16px 0', fontWeight: 'bold', fontSize: '14px', width: '100%', margin: 0, display: 'block', letterSpacing: '4px', wordSpacing: '8px', textTransform: 'uppercase' }}>
        ◆ ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆  ML BASED STYLE PREDICTOR ◆ Discover Your Perfect Look ◆ Smart Outfit Suggestions ◆ Stay Trendy with  ML BASED ◆
      </marquee>

      <footer style={{ background: '#0f172a', color: '#fff', textAlign: 'center', padding: '2rem 1rem', marginTop: '0', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <p style={{ margin: '0 0 0.5rem 0', color: '#cbd5e1' }}>© 2026 AI Style Predictor. All rights reserved.</p>
        <p style={{ margin: '0 0 1rem 0', color: '#94a3b8', fontSize: '0.9rem' }}>Powered by AI to enhance your fashion choices.</p>

        <div style={{ margin: '1rem 0' }}>
          <Link to="/home" style={{ color: '#a78bfa', margin: '0 10px', textDecoration: 'none', fontWeight: '500' }}>Home</Link>
          <Link to="/about" style={{ color: '#a78bfa', margin: '0 10px', textDecoration: 'none', fontWeight: '500' }}>About</Link>
          <Link to="/contact" style={{ color: '#a78bfa', margin: '0 10px', textDecoration: 'none', fontWeight: '500' }}>Contact</Link>
          <Link to="/privacy" style={{ color: '#a78bfa', margin: '0 10px', textDecoration: 'none', fontWeight: '500' }}>Privacy Policy</Link>
        </div>

        <p style={{ margin: '1rem 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>Email: support@aistylepredictor.com</p>
      </footer>
    </div>
  );
}

export default HomePage;
