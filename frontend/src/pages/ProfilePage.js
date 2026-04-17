import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthNavbar from "../components/AuthNavbar";
import "../App.css";

function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: "Guest User", email: "guest@example.com" });
  const [stats, setStats] = useState({ predictions: 0, wishlistItems: 0 });

  useEffect(() => {
    // Load User
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
      setUser(currentUser);
    }

    // Load Stats
    const historyKey = currentUser ? `predictionHistory_${currentUser.email}` : 'predictionHistory';
    const wishlistKey = currentUser ? `wishlist_${currentUser.email}` : 'wishlist';
    const history = JSON.parse(localStorage.getItem(historyKey)) || [];
    const wishlist = JSON.parse(localStorage.getItem(wishlistKey)) || [];
    setStats({
      predictions: history.length,
      wishlistItems: wishlist.length
    });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  return (
    <div className="App">
      <AuthNavbar />

      <div className="container" style={{ maxWidth: "600px" }}>
        <div className="glass-card" style={{ padding: "3rem 2rem", position: "relative" }}>
          
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <div style={{ 
              width: "100px", height: "100px", 
              borderRadius: "50%", 
              background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
              margin: "0 auto 1.5rem auto",
              display: "flex", justifyContent: "center", alignItems: "center",
              fontSize: "3rem", color: "white", fontWeight: "bold",
              boxShadow: "0 10px 25px -5px rgba(168, 85, 247, 0.4)"
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h2 style={{ fontSize: "2rem", margin: "0 0 0.5rem 0", color: "var(--text-primary)" }}>{user.name}</h2>
            <p style={{ color: "var(--text-muted)", margin: 0 }}>{user.email}</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "3rem" }}>
            <div style={{ background: "rgba(15, 23, 42, 0.4)", border: "1px solid var(--glass-border)", borderRadius: "16px", padding: "1.5rem", textAlign: "center" }}>
              <h4 style={{ margin: "0 0 0.5rem 0", color: "var(--text-muted)", fontSize: "0.9rem" }}>Total Predictions</h4>
              <p style={{ fontSize: "2rem", fontWeight: "700", color: "#c084fc", margin: 0 }}>{stats.predictions}</p>
            </div>
            <div style={{ background: "rgba(15, 23, 42, 0.4)", border: "1px solid var(--glass-border)", borderRadius: "16px", padding: "1.5rem", textAlign: "center" }}>
              <h4 style={{ margin: "0 0 0.5rem 0", color: "var(--text-muted)", fontSize: "0.9rem" }}>Saved Outfits</h4>
              <p style={{ fontSize: "2rem", fontWeight: "700", color: "#f472b6", margin: 0 }}>{stats.wishlistItems}</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="submit-btn" 
            style={{ width: "100%", background: "transparent", border: "2px solid #ef4444", color: "#ef4444", boxShadow: "none" }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
