import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AuthNavbar from "../components/AuthNavbar";
import "../App.css";

function HistoryPage() {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  const getUserKey = () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    return user ? `predictionHistory_${user.email}` : 'predictionHistory';
  };

  useEffect(() => {
    const storedHistory = JSON.parse(localStorage.getItem(getUserKey())) || [];
    setHistory(storedHistory);
  }, []);

  const handleDelete = (id) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem(getUserKey(), JSON.stringify(updatedHistory));
  };

  const handleClearAll = () => {
    setHistory([]);
    localStorage.removeItem(getUserKey());
  };

  const handleRerun = (inputs) => {
    navigate('/predict', { state: { presetData: inputs } });
  };

  return (
    <div className="App">
      <AuthNavbar />

      <div className="container" style={{ maxWidth: "1000px" }}>
        <div className="glass-card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
            <h2 className="section-title" style={{ margin: 0, fontSize: "2rem" }}>Prediction History</h2>
            {history.length > 0 && (
              <button
                onClick={handleClearAll}
                style={{
                  background: "transparent",
                  color: "#ef4444",
                  border: "1px solid #ef4444",
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "0.9rem"
                }}
              >
                Clear All History
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "#94a3b8" }}>
              <p>No predictions yet. Head over to the Dashboard to create one!</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "1.5rem" }}>
              {history.map((item) => (
                <div key={item.id} style={{
                  background: "rgba(15, 23, 42, 0.4)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid rgba(255, 255, 255, 0.05)", paddingBottom: "1rem" }}>
                    <div>
                      <h3 style={{ margin: "0 0 0.5rem 0", color: "#c084fc", fontSize: "1.5rem" }}>
                        {item.result.Category || item.result["Main Category"]}
                      </h3>
                      {item.result.Brand && (
                        <p style={{ margin: "-0.25rem 0 0.5rem 0", color: "#818cf8", fontSize: "1.1rem", fontWeight: "600" }}>
                          by <a href={`https://www.google.com/search?btnI=1&q=${encodeURIComponent(item.result.Brand + " official website")}`} target="_blank" rel="noopener noreferrer" style={{ color: '#818cf8', textDecoration: 'underline', textUnderlineOffset: '2px' }} title="Visit original brand website">{item.result.Brand}</a>
                        </p>
                      )}
                      <p style={{ margin: 0, color: "#cbd5e1", fontSize: "1.1rem" }}>
                        {item.result["Brand Tier"]} Tier • {item.result.Rating} ⭐
                      </p>
                      {item.result.Price && (
                        <p style={{ margin: "0.5rem 0 0 0", color: "#a78bfa", fontWeight: "700", fontSize: "1.2rem" }}>
                          Price: ₹{item.result.Price.toLocaleString()}
                        </p>
                      )}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "0.85rem", color: "#64748b" }}>{item.date}</span>
                    </div>
                  </div>

                  <div>
                    <span style={{ color: "#a78bfa", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: "600" }}>
                      Uploaded Details
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.75rem" }}>
                      {Object.entries(item.inputs).map(([key, value]) => {
                        if (!value) return null;
                        return (
                          <span key={key} style={{
                            background: "rgba(255, 255, 255, 0.05)",
                            border: "1px solid rgba(255, 255, 255, 0.1)",
                            padding: "0.4rem 0.75rem",
                            borderRadius: "8px",
                            fontSize: "1.0rem",
                            color: "#e2e8f0"
                          }}>
                            <strong>{key}:</strong> {value}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem", justifyContent: "flex-end" }}>
                    <button
                      onClick={() => handleRerun(item.inputs)}
                      className="submit-btn"
                      style={{ padding: "0.75rem 2rem", fontSize: "1.1rem", margin: 0 }}
                    >
                      Re-run Prediction
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      style={{
                        background: "transparent",
                        color: "#ef4444",
                        border: "none",
                        padding: "0.5rem 1rem",
                        cursor: "pointer",
                        fontSize: "1.0rem",
                        textDecoration: "underline"
                      }}
                    >
                      Delete
                    </button>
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

export default HistoryPage;
