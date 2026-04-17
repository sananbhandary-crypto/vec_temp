import React from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../AI_Style_Logo.png";
import { useTheme } from "../context/ThemeContext";

function AuthNavbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const navLinks = [
    { name: "Home", path: "/home" },
    { name: "Predict", path: "/predict" },
    { name: "History", path: "/history" },
    { name: "Wishlist", path: "/wishlist" },
    { name: "Report", path: "/report" },
  ];

  return (
    <nav className="navbar" style={{ marginBottom: "2rem", width: "100%", boxSizing: "border-box" }}>
      <div className="nav-brand">
        <Link to="/home" style={{ textDecoration: "none", color: "inherit", display: "flex", alignItems: "center", gap: "10px" }}>
          <img src={logo} alt="Style ML Based Logo" className="nav-logo" style={{ height: "45px", filter: theme === 'dark' ? 'invert(1) brightness(2)' : 'none' }} />
        </Link>
      </div>

      <div className="nav-auth" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        {navLinks.map((link) => (
          <Link
            key={link.name}
            to={link.path}
            style={{
              color: location.pathname === link.path ? "#c084fc" : "#cbd5e1",
              textDecoration: "none",
              fontWeight: location.pathname === link.path ? "bold" : "normal",
              transition: "color 0.3s ease",
            }}
          >
            {link.name}
          </Link>
        ))}

        {/* Theme Toggle Slider */}
        <label className="theme-slider" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '50px', padding: '0.2rem', position: 'relative', width: '56px', height: '28px' }} title="Toggle Theme">
          <input
            type="checkbox"
            checked={theme === 'dark'}
            onChange={toggleTheme}
            style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }}
          />
          <span style={{
            position: 'absolute',
            top: '2px',
            left: theme === 'dark' ? '30px' : '2px',
            width: '24px',
            height: '24px',
            background: 'white',
            borderRadius: '50%',
            transition: '0.3s ease',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '12px'
          }}>
            {theme === 'dark' ? '🌙' : '☀️'}
          </span>
        </label>

        <Link
          to="/profile"
          className="submit-btn"
          style={{
            padding: "0.4rem 1.2rem",
            fontSize: "1rem",
            background: "rgba(192, 132, 252, 0.2)",
            border: "1px solid #c084fc",
            color: "#c084fc",
            boxShadow: "none",
            borderRadius: "50px",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}
        >
          👤 Profile
        </Link>
      </div>
    </nav>
  );
}

export default AuthNavbar;
