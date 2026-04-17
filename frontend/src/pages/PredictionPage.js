import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import AuthNavbar from "../components/AuthNavbar";
import logo from "../AI_Style_Logo.png";
import "../App.css";

function PredictionPage() {
  const location = useLocation();
  const [formData, setFormData] = useState({
    "Gender": "",
    "Age Group": "",
    "Season": "",
    "Usage": "",
    "Fit Type": "",
    "Color": "",
    "Size": "",
    "Material": "",
    "Brand Tier": "",
    "Garment Part": ""
  });

  useEffect(() => {
    if (location.state && location.state.presetData) {
      setFormData(location.state.presetData);
    }
  }, [location]);

  const [result, setResult] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const isFormValid = Object.values(formData).every(val => val !== "");

  const handleSubmit = async () => {
    if (!isFormValid) {
      setErrorMsg("Please select all options before predicting.");
      return;
    }

    setIsLoading(true);
    setResult(null);
    setWishlist([]);
    setErrorMsg("");
    
    const dataToSend = { ...formData };

    try {
      const res = await axios.post("http://127.0.0.1:5000/predict", dataToSend);
      
      // Artificial delay to show the ML processing animation
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (res.data.error) {
        setErrorMsg(res.data.error);
      } else {
        setResult(res.data.primary);
        setWishlist(res.data.wishlist);
        
        // Save to History (Primary result)
        const newHistoryItem = {
          id: Date.now().toString(),
          date: new Date().toLocaleString(),
          inputs: { ...formData },
          result: res.data.primary
        };
        const user = JSON.parse(localStorage.getItem('currentUser'));
        const historyKey = user ? `predictionHistory_${user.email}` : 'predictionHistory';
        const existingHistory = JSON.parse(localStorage.getItem(historyKey)) || [];
        localStorage.setItem(historyKey, JSON.stringify([newHistoryItem, ...existingHistory]));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Error fetching prediction. Is the backend running?");
    } finally {
      setIsLoading(false);
    }
  };

  const inputs = [
    { name: "Gender", options: ["Men", "Unisex", "Women"] },
    { name: "Age Group", options: ["Adults", "Kids", "Teens"] },
    { name: "Season", options: ["All", "Monsoon", "Summer", "Winter"] },
    { name: "Usage", options: ["Casual", "Ethnic", "Formal", "Party", "Sports"] },
    { name: "Fit Type", options: ["Loose", "Regular", "Slim"] },
    { name: "Color", options: ["Beige", "Black", "Blue", "Brown", "Green", "Grey", "Navy", "Pink", "Red", "White", "Yellow"] },
    { name: "Size", options: ["L", "M", "S", "XL", "XS"] },
    { name: "Material", options: ["Blended", "Cotton", "Denim", "Polyester", "Wool"] },
    { name: "Brand Tier", options: ["Budget", "Mid-range", "Premium"] },
    { name: "Garment Part", options: ["Top", "Bottom", "Outerwear", "Full-body"] }
  ];

  return (
    <div className="App">
      <AuthNavbar />
      
      {isLoading && (
        <div className="fullscreen-overlay">
          <img src={logo} alt="Style ML Based Logo" className="logo-pulse" style={{ filter: 'invert(1) brightness(2)' }} />
          <h2 style={{ color: 'white', fontWeight: 'bold', letterSpacing: '1px' }}>Analyzing style profile...</h2>
          <div className="spinner" style={{ marginTop: '1.5rem', width: '30px', height: '30px', borderWidth: '4px' }}></div>
        </div>
      )}
      
      <div className="container" style={{maxWidth: '1200px'}}>
        <div className="glass-card">
          <div className="header-section">
            <h2>Style ML Based</h2>
            <p>Predict your perfect fashion recommendation</p>
          </div>

          <div className="form-grid" style={{gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))'}}>
            {inputs.map((input) => (
              <div key={input.name} className="input-group">
                <label htmlFor={input.name}>{input.name}</label>
                <select
                  id={input.name}
                  name={input.name}
                  onChange={handleChange}
                  value={formData[input.name]}
                  className="form-input"
                >
                  <option value="" disabled>Select {input.name}</option>
                  {input.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="btn-container">
            <button 
              className="submit-btn" 
              onClick={handleSubmit} 
              disabled={isLoading || !isFormValid}
              style={{ opacity: (!isFormValid && !isLoading) ? 0.6 : 1, cursor: (!isFormValid && !isLoading) ? 'not-allowed' : 'pointer', padding: '1rem 3rem' }}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  Analyzing...
                </>
              ) : (
                "Predict Style"
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="result-container" style={{color: '#ef4444', marginBottom: '1rem', fontWeight: '500'}}>
              <span>{errorMsg}</span>
            </div>
          )}

          {result && !errorMsg && (
            <div className="prediction-results">
              <div className="result-container">
                <div className="result-box" style={{ padding: '2.5rem', minWidth: '350px' }}>
                  <span style={{ fontSize: '1.1rem', letterSpacing: '2px', color: '#a78bfa', fontWeight: 'bold' }}>TOP PICK</span>
                  <h3 style={{ fontSize: '3rem', margin: '0.8rem 0' }}>{result.Category}</h3>
                  <h4 style={{ fontSize: '1.8rem', color: '#e2e8f0', marginTop: '-0.5rem', marginBottom: '0.5rem' }}>
                    by <a href={`https://www.google.com/search?btnI=1&q=${encodeURIComponent(result.Brand + " official website")}`} target="_blank" rel="noopener noreferrer" style={{ color: '#e2e8f0', textDecoration: 'underline', textUnderlineOffset: '4px' }} title="Visit original brand website">{result.Brand}</a>
                  </h4>
                  <p style={{color: '#cbd5e1', fontSize: '1.2rem', margin: '0.5rem 0 0 0'}}>
                    {result["Brand Tier"]} Tier • {result.Rating} ⭐
                  </p>
                  <div style={{ marginTop: '1.5rem', fontWeight: '800', color: '#60a5fa', fontSize: '2rem' }}>
                    ₹{result.Price.toLocaleString()}
                  </div>
                  <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.5rem' }}>{result.Confidence}% match confidence</p>
                  
                  <div style={{ marginTop: '2rem' }}>
                    <button
                      onClick={() => {
                        const newItem = {
                          id: Date.now().toString() + "_primary",
                          date: new Date().toLocaleDateString(),
                          inputs: { ...formData },
                          result: result
                        };
                        const user = JSON.parse(localStorage.getItem('currentUser'));
                        const wishlistKey = user ? `wishlist_${user.email}` : 'wishlist';
                        const existing = JSON.parse(localStorage.getItem(wishlistKey)) || [];
                        localStorage.setItem(wishlistKey, JSON.stringify([newItem, ...existing]));
                        alert('Top Pick saved to your wishlist! ❤️');
                      }}
                      className="submit-btn"
                      style={{
                        padding: '0.6rem 1.5rem',
                        fontSize: '0.9rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid #ef4444',
                        color: '#ef4444',
                        margin: '0 auto',
                        boxShadow: 'none'
                      }}
                    >
                      ❤️ Save to Wishlist
                    </button>
                  </div>
                </div>
              </div>

              {/* Wishlist Alternatives */}
              <div style={{ marginTop: '3rem' }}>
                <h3 style={{ fontSize: '2rem', marginBottom: '1.5rem', color: '#f472b6' }}>Style Wishlist Suggestions</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
                  {wishlist.map((item, idx) => (
                    <div key={idx} className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', background: 'rgba(255,255,255,0.03)' }}>
                      <span style={{ fontSize: '0.8rem', color: '#f472b6', fontWeight: 'bold', letterSpacing: '1px' }}>OPTION #{idx+2}</span>
                      <h4 style={{ fontSize: '1.4rem', margin: '0.5rem 0' }}>{item.Category}</h4>
                      <p style={{ color: '#cbd5e1', fontSize: '1rem' }}>by <a href={`https://www.google.com/search?btnI=1&q=${encodeURIComponent(item.Brand + " official website")}`} target="_blank" rel="noopener noreferrer" style={{ color: '#cbd5e1', textDecoration: 'underline', textUnderlineOffset: '2px' }} title="Visit original brand website">{item.Brand}</a></p>
                      <div style={{ margin: '0.8rem 0', fontWeight: 'bold', color: '#fff' }}>₹{item.Price.toLocaleString()}</div>
                      <button 
                        onClick={() => {
                          const newItem = {
                            id: Date.now().toString() + "_" + idx,
                            date: new Date().toLocaleDateString(),
                            inputs: { ...formData },
                            result: item
                          };
                          const user = JSON.parse(localStorage.getItem('currentUser'));
                          const wishlistKey = user ? `wishlist_${user.email}` : 'wishlist';
                          const existing = JSON.parse(localStorage.getItem(wishlistKey)) || [];
                          localStorage.setItem(wishlistKey, JSON.stringify([newItem, ...existing]));
                          alert(`Added ${item.Category} to your wishlist! ❤️`);
                        }}
                        style={{ background: 'none', border: '1px solid #f472b6', color: '#f472b6', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.8rem', cursor: 'pointer' }}
                      >
                        ❤️ Save
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


export default PredictionPage;
