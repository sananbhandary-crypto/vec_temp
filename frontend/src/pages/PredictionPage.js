import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import AuthNavbar from "../components/AuthNavbar";
import logo from "../AI_Style_Logo.png";
import "../App.css";

function PredictionPage() {
  const location = useLocation();
  const [formData, setFormData] = useState({
    "Gender": "Women", // Default to Women
    "Usage": "",
    "Budget": "",
    "Category": "",
    "Color": "",
    "Fit Type": ""
  });

  useEffect(() => {
    if (location.state && location.state.presetData) {
      setFormData(location.state.presetData);
    }
  }, [location]);

  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Dynamic category options based on Gender and Occasion
  const genderOccasionCategories = {
    "Men": {
      "Casual": ["T-Shirt", "Jeans", "Hoodie", "Sneakers", "Shorts", "Trackpants"],
      "Formal": ["Shirt", "Trousers", "Blazer", "Formal Shoes", "Coat"],
      "Party":  ["Shirt", "Jacket", "Jeans", "Blazer", "Sneakers"],
      "Sports": ["Trackpants", "T-Shirt", "Sneakers", "Shorts"],
      "Ethnic": ["Kurta", "Pyjama", "Nehru Jacket"]
    },
    "Women": {
      "Casual": ["T-Shirt", "Jeans", "Hoodie", "Sneakers", "Shorts", "Leggings"],
      "Formal": ["Shirt", "Trousers", "Blazer", "Formal Shoes", "Coat"],
      "Party":  ["Dress", "Heels", "Skirt", "Party Top", "Jacket"],
      "Sports": ["Trackpants", "Tank Top", "Sneakers", "Shorts", "Leggings"],
      "Ethnic": ["Kurti", "Salwar", "Lehenga", "Saree"]
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "Usage") {
      // Reset Category when Occasion changes
      setFormData({ ...formData, [name]: value, Category: "" });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleGenderToggle = (gender) => {
    // Reset Category when Gender changes to avoid invalid combinations
    setFormData({ ...formData, Gender: gender, Category: "" });
  };

  // Only Usage and Budget are mandatory now
  const isFormValid = formData.Usage !== "" && formData.Budget !== "";

  const handleSubmit = async () => {
    if (!isFormValid) {
      setErrorMsg("Please select 'Occasion' and 'Budget' before predicting.");
      return;
    }

    setIsLoading(true);
    setRecommendations([]);
    setErrorMsg("");
    
    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setErrorMsg(data.error || "Failed to fetch recommendations.");
      } else {
        setRecommendations(data.recommendations);
        
        // Save to History
        const newHistoryItem = {
          id: Date.now().toString(),
          date: new Date().toLocaleString(),
          inputs: { ...formData },
          result: data.recommendations[0] // Save the top recommendation as history summary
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

  const mandatoryInputs = [
    { name: "Usage", label: "Occasion", options: ["Casual", "Formal", "Party", "Sports", "Ethnic"] },
    { name: "Budget", label: "Budget", options: ["₹500–₹1000", "₹1000–₹3000", "₹3000+"] }
  ];

  const currentCategoryOptions = genderOccasionCategories[formData.Gender]?.[formData.Usage] || [];

  return (
    <div className="App">
      <AuthNavbar />
      
      {isLoading && (
        <div className="fullscreen-overlay">
          <img src={logo} alt="Style ML Based Logo" className="logo-pulse" style={{ filter: 'invert(1) brightness(2)' }} />
          <h2 style={{ color: 'white', fontWeight: 'bold', letterSpacing: '1px' }}>👉 Finding best matches...</h2>
          <div className="spinner" style={{ marginTop: '1.5rem', width: '30px', height: '30px', borderWidth: '4px' }}></div>
        </div>
      )}
      
      <div className="container" style={{maxWidth: '1200px'}}>
        <div className="glass-card">
          <div className="header-section">
            <h2>Your Personal Stylist</h2>
            <p>Get top fashion recommendations ranked by match score</p>
          </div>

          {/* Gender Toggle */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.1)', borderRadius: '30px', padding: '5px' }}>
              <button 
                onClick={() => handleGenderToggle('Men')}
                style={{
                  padding: '10px 30px', border: 'none', borderRadius: '25px', cursor: 'pointer',
                  background: formData.Gender === 'Men' ? '#3b82f6' : 'transparent',
                  color: formData.Gender === 'Men' ? 'white' : '#cbd5e1',
                  fontWeight: 'bold', transition: '0.3s'
                }}
              >Men</button>
              <button 
                onClick={() => handleGenderToggle('Women')}
                style={{
                  padding: '10px 30px', border: 'none', borderRadius: '25px', cursor: 'pointer',
                  background: formData.Gender === 'Women' ? '#f472b6' : 'transparent',
                  color: formData.Gender === 'Women' ? 'white' : '#cbd5e1',
                  fontWeight: 'bold', transition: '0.3s'
                }}
              >Women</button>
            </div>
          </div>

          <div className="form-grid" style={{gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))'}}>
            {mandatoryInputs.map((input) => (
              <div key={input.name} className="input-group">
                <label htmlFor={input.name} style={{ color: '#a78bfa' }}>{input.label} *</label>
                <select
                  id={input.name}
                  name={input.name}
                  onChange={handleChange}
                  value={formData[input.name]}
                  className="form-input"
                  style={{ border: '1px solid #a78bfa' }}
                >
                  <option value="" disabled>Select {input.name}</option>
                  {input.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div style={{
            marginTop: '2rem',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '20px',
            padding: '1.75rem',
          }}>
            <h4 style={{ color: '#94a3b8', marginBottom: '1.25rem', fontSize: '0.95rem', fontWeight: '600', letterSpacing: '0.5px' }}>Optional Preferences</h4>

            {/* Row 1: Looking For — full width */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div className="input-group">
                <label htmlFor="Category">👗 Looking For</label>
                <select
                  id="Category"
                  name="Category"
                  onChange={handleChange}
                  value={formData.Category}
                  className="form-input"
                  disabled={!formData.Usage}
                  style={{
                    opacity: formData.Usage ? 1 : 0.5,
                    cursor: formData.Usage ? 'pointer' : 'not-allowed',
                  }}
                >
                  <option value="">Any</option>
                  {currentCategoryOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Color + Fit Type — side by side */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div className="input-group">
                <label htmlFor="Color">🎨 Color</label>
                <select
                  id="Color"
                  name="Color"
                  onChange={handleChange}
                  value={formData.Color}
                  className="form-input"
                >
                  <option value="">Any</option>
                  {["Black", "White", "Blue", "Red", "Green", "Pink", "Yellow", "Beige"].map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label htmlFor="Fit Type">📐 Fit Type</label>
                <select
                  id="Fit Type"
                  name="Fit Type"
                  onChange={handleChange}
                  value={formData["Fit Type"]}
                  className="form-input"
                >
                  <option value="">Any</option>
                  {["Slim", "Regular", "Loose"].map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="btn-container" style={{ marginTop: '2.5rem' }}>
            <button 
              className="submit-btn" 
              onClick={handleSubmit} 
              disabled={isLoading || !isFormValid}
              style={{ opacity: (!isFormValid && !isLoading) ? 0.6 : 1, cursor: (!isFormValid && !isLoading) ? 'not-allowed' : 'pointer', padding: '1rem 3rem' }}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  Searching...
                </>
              ) : (
                "Get Recommendations"
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="result-container" style={{color: '#ef4444', marginBottom: '1rem', fontWeight: '500'}}>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Shimmer Loading Skeleton */}
          {isLoading && (
            <div className="prediction-results" style={{ marginTop: '4rem' }}>
              <h3 className="picks-heading"><span className="sparkle">✨</span> Finding Your Perfect Style...</h3>
              <div className="shimmer-grid">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="shimmer-card">
                    <div className="shimmer-circle"></div>
                    <div style={{ marginTop: '3rem' }}>
                      <div className="shimmer-line title"></div>
                      <div className="shimmer-line brand"></div>
                      <div className="shimmer-line price"></div>
                      <div className="shimmer-line insight"></div>
                      <div className="shimmer-line insight" style={{ width: '85%' }}></div>
                      <div className="shimmer-line insight" style={{ width: '70%' }}></div>
                      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                        <div className="shimmer-line btn"></div>
                        <div className="shimmer-line btn"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recommendations.length > 0 && !errorMsg && (
            <div className="prediction-results" style={{ marginTop: '4rem' }}>
              <h3 className="picks-heading"><span className="sparkle">✨</span> Top Picks For You</h3>
              
              {/* SVG gradient definition for progress rings */}
              <svg width="0" height="0" style={{ position: 'absolute' }}>
                <defs>
                  <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#60a5fa" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="reco-grid">
                {recommendations.map((item, idx) => {
                  const matchScore = item["Match Score"];
                  const circumference = 2 * Math.PI * 30;
                  const offset = circumference - (matchScore / 100) * circumference;
                  const isHighConfidence = matchScore >= 50;

                  // Outfit suggestions based on occasion + category
                  const getOutfitSuggestions = (category, occasion) => {
                    const usage = (occasion || '').toLowerCase();
                    const cat = category.toLowerCase();

                    // Occasion-first mapping for contextual accuracy
                    const occasionOutfits = {
                      'sports': { bottom: 'Track Pants',        bottomIcon: '👖', shoe: 'Running Shoes',     shoeIcon: '👟' },
                      'formal': { bottom: 'Trousers',           bottomIcon: '👖', shoe: 'Formal Shoes',      shoeIcon: '👞' },
                      'party':  { bottom: 'Stylish Pants',      bottomIcon: '👖', shoe: 'Heels',             shoeIcon: '👠' },
                      'ethnic': { bottom: 'Churidar',           bottomIcon: '🦵', shoe: 'Juttis',            shoeIcon: '🥿' },
                      'casual': { bottom: 'Jeans',              bottomIcon: '👖', shoe: 'Sneakers',          shoeIcon: '👟' },
                    };

                    // Category-specific overrides within an occasion
                    const categoryOverrides = {
                      'sports': {
                        'tank top':    { bottom: 'Track Shorts',    bottomIcon: '🩳', shoe: 'Sport Sandals',    shoeIcon: '👟' },
                        'trackpants':  { bottom: 'Sports T-Shirt',  bottomIcon: '👕', shoe: 'Running Shoes',    shoeIcon: '👟' },
                        'leggings':    { bottom: 'Sports Bra / Tee', bottomIcon: '👕', shoe: 'Training Shoes',  shoeIcon: '👟' },
                        'shorts':      { bottom: 'Sports T-Shirt',  bottomIcon: '👕', shoe: 'Running Shoes',    shoeIcon: '👟' },
                        'sneakers':    { bottom: 'Joggers',         bottomIcon: '👖', shoe: 'Sports Socks',     shoeIcon: '🧦' },
                      },
                      'formal': {
                        'shirt':       { bottom: 'Formal Trousers', bottomIcon: '👖', shoe: 'Derby Shoes',      shoeIcon: '👞' },
                        'blazer':      { bottom: 'Tailored Trousers', bottomIcon: '👖', shoe: 'Oxford Shoes',   shoeIcon: '👞' },
                        'trousers':    { bottom: 'Dress Shirt',     bottomIcon: '👔', shoe: 'Leather Shoes',    shoeIcon: '👞' },
                        'coat':        { bottom: 'Wool Trousers',   bottomIcon: '👖', shoe: 'Leather Boots',    shoeIcon: '🥾' },
                      },
                      'party': {
                        'dress':       { bottom: 'Sheer Tights',    bottomIcon: '🦵', shoe: 'Stiletto Heels',   shoeIcon: '👠' },
                        'skirt':       { bottom: 'Crop Top',        bottomIcon: '👕', shoe: 'Ankle Boots',      shoeIcon: '👢' },
                        'jacket':      { bottom: 'Stylish Pants',   bottomIcon: '👖', shoe: 'Chelsea Boots',    shoeIcon: '🥾' },
                      },
                      'ethnic': {
                        'kurti':       { bottom: 'Leggings / Churidar', bottomIcon: '🦵', shoe: 'Juttis',      shoeIcon: '🥿' },
                        'kurta':       { bottom: 'Pyjama / Churidar',  bottomIcon: '🦵', shoe: 'Kolhapuris',   shoeIcon: '🥿' },
                        'nehru jacket': { bottom: 'Kurta Pyjama',  bottomIcon: '🦵', shoe: 'Mojaris',          shoeIcon: '🥿' },
                        'salwar':      { bottom: 'Kameez',          bottomIcon: '👗', shoe: 'Juttis',           shoeIcon: '🥿' },
                      },
                      'casual': {
                        't-shirt':     { bottom: 'Chinos',          bottomIcon: '👖', shoe: 'White Sneakers',   shoeIcon: '👟' },
                        'shirt':       { bottom: 'Jeans',           bottomIcon: '👖', shoe: 'Loafers',          shoeIcon: '👞' },
                        'jeans':       { bottom: 'Fitted T-Shirt',  bottomIcon: '👕', shoe: 'Canvas Sneakers',  shoeIcon: '👟' },
                        'hoodie':      { bottom: 'Joggers',         bottomIcon: '👖', shoe: 'Sneakers',         shoeIcon: '👟' },
                        'shorts':      { bottom: 'Polo Shirt',      bottomIcon: '👕', shoe: 'Slides',           shoeIcon: '🩴' },
                        'jacket':      { bottom: 'Dark Jeans',      bottomIcon: '👖', shoe: 'Chelsea Boots',    shoeIcon: '🥾' },
                        'sweater':     { bottom: 'Corduroy Pants',  bottomIcon: '👖', shoe: 'Suede Boots',      shoeIcon: '🥾' },
                      },
                    };

                    // Try category override within the occasion first, then fallback to occasion default
                    const overrides = categoryOverrides[usage] || {};
                    return overrides[cat] || occasionOutfits[usage] || { bottom: 'Classic Jeans', bottomIcon: '👖', shoe: 'Versatile Sneakers', shoeIcon: '👟' };
                  };

                  // Map reasons to premium AI language with icons
                  const mapReason = (reason) => {
                    const mappings = {
                      "Matches your occasion":           { icon: "🎯", text: "High compatibility with your preferences" },
                      "Fits your budget":                { icon: "💰", text: "Optimized for your budget range" },
                      "Your preferred category":         { icon: "✅", text: "Matches your selected style category" },
                      "AI highly recommends this style": { icon: "🤖", text: "AI-curated recommendation for your profile" },
                      "Your favorite color":             { icon: "🎨", text: "Matches your color preference" },
                      "Matches your fit preference":     { icon: "📐", text: "Tailored to your fit preference" },
                      "Trending right now":              { icon: "🔥", text: "Popular among similar users" },
                    };
                    return mappings[reason] || { icon: "✨", text: reason };
                  };

                  const outfit = getOutfitSuggestions(item.Category, formData.Usage);

                  return (
                    <div key={idx} className="reco-card">
                      {/* Rank Badge */}
                      <div className={`rank-badge ${idx === 0 ? 'rank-1' : idx === 1 ? 'rank-2' : idx === 2 ? 'rank-3' : 'rank-other'}`}>
                        #{idx + 1}
                      </div>

                      {/* Best Match Tag on #1 */}
                      {idx === 0 && <div className="best-match-tag">⭐ Best Match</div>}

                      {/* Match Score Progress Ring */}
                      <div className="match-ring-container">
                        <svg className="match-ring-svg" viewBox="0 0 64 64">
                          <circle className="match-ring-bg" cx="32" cy="32" r="30" />
                          <circle
                            className="match-ring-fill"
                            cx="32" cy="32" r="30"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                          />
                        </svg>
                        <span className="match-ring-text">{matchScore}%</span>
                        <span className="match-ring-label">Match</span>
                      </div>

                      <div className="reco-card-body">
                        <h4 className="reco-category">{item.Category}</h4>
                        <p className="reco-brand">by <span>{item.Brand}</span></p>

                        {/* AI Recommended + Confidence labels */}
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          <div className="confidence-label confidence-high" style={{ background: 'rgba(139, 92, 246, 0.1)', borderColor: 'rgba(139, 92, 246, 0.25)', color: '#a78bfa' }}>
                            🤖 AI Recommended
                          </div>
                          <div className={`confidence-label ${isHighConfidence ? 'confidence-high' : 'confidence-medium'}`}>
                            {isHighConfidence ? '🟢' : '🟡'} Confidence: {isHighConfidence ? 'High' : 'Medium'}
                          </div>
                        </div>

                        {/* Tags */}
                        <div className="reco-tags" style={{ marginTop: '1rem' }}>
                          {item["Style Tag"] && <span className="reco-tag style">{item["Style Tag"]}</span>}
                          {item.Season && <span className="reco-tag season">{item.Season}</span>}
                        </div>

                        {/* Price */}
                        <div className="reco-price">₹{item.Price.toLocaleString()}</div>

                        {/* AI Insights */}
                        <div className="ai-insights">
                          <p className="ai-insights-title">🧠 AI Insights</p>
                          {item.Reasons.map((reason, i) => {
                            const mapped = mapReason(reason);
                            return (
                              <div key={i} className="ai-insight-item">
                                <span className="ai-insight-icon">{mapped.icon}</span>
                                <span>{mapped.text}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Action Buttons — ABOVE Complete the Look */}
                        <div className="reco-actions">
                          <a href={item["Product URL"]} target="_blank" rel="noopener noreferrer" style={{ flex: 1, textDecoration: 'none' }}>
                            <button className="reco-btn primary" style={{ width: '100%' }}>🛍 View Product</button>
                          </a>
                          <a href={item["Brand URL"]} target="_blank" rel="noopener noreferrer" style={{ flex: 1, textDecoration: 'none' }}>
                            <button className="reco-btn secondary" style={{ width: '100%' }}>🌐 View Brand Website</button>
                          </a>
                        </div>

                        {/* Wishlist Button */}
                        <button
                          className="reco-wishlist-btn"
                          onClick={() => {
                            const newItem = {
                              id: Date.now().toString(),
                              date: new Date().toLocaleDateString(),
                              inputs: { ...formData },
                              result: item
                            };
                            const user = JSON.parse(localStorage.getItem('currentUser'));
                            const wishlistKey = user ? `wishlist_${user.email}` : 'wishlist';
                            const existing = JSON.parse(localStorage.getItem(wishlistKey)) || [];
                            localStorage.setItem(wishlistKey, JSON.stringify([newItem, ...existing]));
                            alert(`Saved ${item.Brand} ${item.Category} to Wishlist! ❤️`);
                          }}
                        >
                          ❤️ Save to Wishlist
                        </button>

                        {/* Divider */}
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', margin: '1.25rem 0 0 0' }}></div>

                        {/* Complete the Look — secondary section below buttons */}
                        <div className="complete-look" style={{ marginTop: '1.25rem', marginBottom: '0' }}>
                          <p className="complete-look-title">👗 Complete the Look</p>
                          <div className="look-items">
                            <a href={`https://www.google.com/search?q=${encodeURIComponent(outfit.bottom + ' buy')}`} target="_blank" rel="noopener noreferrer" style={{ flex: 1, textDecoration: 'none' }}>
                              <div className="look-item" style={{ cursor: 'pointer' }}>
                                <div className="look-item-icon">{outfit.bottomIcon}</div>
                                <div className="look-item-label">Bottom:</div>
                                <div className="look-item-name">{outfit.bottom}</div>
                              </div>
                            </a>
                            <a href={`https://www.google.com/search?q=${encodeURIComponent(outfit.shoe + ' buy')}`} target="_blank" rel="noopener noreferrer" style={{ flex: 1, textDecoration: 'none' }}>
                              <div className="look-item" style={{ cursor: 'pointer' }}>
                                <div className="look-item-icon">{outfit.shoeIcon}</div>
                                <div className="look-item-label">Shoes:</div>
                                <div className="look-item-name">{outfit.shoe}</div>
                              </div>
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  );

                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PredictionPage;
