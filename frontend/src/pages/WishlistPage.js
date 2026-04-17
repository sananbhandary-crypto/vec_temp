import React, { useState, useEffect } from "react";
import AuthNavbar from "../components/AuthNavbar";
import "../App.css";

function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);

  const getUserKey = () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    return user ? `wishlist_${user.email}` : 'wishlist';
  };

  useEffect(() => {
    const storedWishlist = JSON.parse(localStorage.getItem(getUserKey())) || [];
    setWishlist(storedWishlist);
  }, []);

  const handleRemove = (id) => {
    const updated = wishlist.filter(item => item.id !== id);
    setWishlist(updated);
    localStorage.setItem(getUserKey(), JSON.stringify(updated));
  };

  return (
    <div className="App">
      <AuthNavbar />

      <div className="container" style={{ maxWidth: "1000px" }}>
        <div className="glass-card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
            <h2 className="section-title" style={{ margin: 0, fontSize: "2rem" }}>❤️ My Wishlist</h2>
          </div>

          {wishlist.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "#94a3b8" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🛍️</div>
              <p>Your wishlist is empty! Save stunning outfits from the Dashboard.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
              {wishlist.map((item) => (
                <div key={item.id} style={{
                  background: "rgba(15, 23, 42, 0.4)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                  position: "relative"
                }} className="wishlist-card">
                  
                  <button 
                    onClick={() => handleRemove(item.id)}
                    style={{
                      position: "absolute",
                      top: "10px", right: "10px",
                      background: "rgba(239, 68, 68, 0.1)",
                      border: "none",
                      color: "#ef4444",
                      width: "30px", height: "30px",
                      borderRadius: "50%",
                      cursor: "pointer",
                      display: "flex", justifyContent: "center", alignItems: "center"
                    }}
                    title="Remove from Wishlist"
                  >
                    ✕
                  </button>

                  <div style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)", paddingBottom: "1rem" }}>
                    <h3 style={{ margin: "0 0 0.5rem 0", color: "#c084fc", fontSize: "1.5rem" }}>
                      {item.result.Category || item.result["Main Category"]}
                    </h3>
                    <p style={{ margin: 0, color: "#cbd5e1", fontSize: "0.9rem" }}>
                      {item.result["Brand Tier"]} Tier • {item.result.Rating} ⭐
                    </p>
                  </div>

                  <div>
                    <span style={{ color: "#a78bfa", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: "600", display: "block", marginBottom: "0.5rem" }}>
                      Outfit Details
                    </span>
                    <ul style={{ paddingLeft: "1.2rem", margin: 0, color: "#e2e8f0", fontSize: "0.85rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                      {Object.entries(item.inputs).map(([key, value]) => {
                        if (!value) return null;
                        return (
                          <li key={key}>
                            <strong>{key}:</strong> {value}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <div style={{ marginTop: "auto", flexGrow: 1, display: "flex", alignItems: "flex-end" }}>
                      <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Saved on {item.date}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default WishlistPage;
