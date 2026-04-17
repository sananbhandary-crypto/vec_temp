import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      const res = await axios.post("http://127.0.0.1:5000/signup", {
        name: name || "New Fashionista",
        email: email,
        password: password
      });

      if (res.status === 201) {
        localStorage.setItem('currentUser', JSON.stringify({ name: res.data.user.name, email: res.data.user.email }));

        // Migrate anonymous/global predictions into this user's account
        const globalHistory = JSON.parse(localStorage.getItem('predictionHistory'));
        if (globalHistory && globalHistory.length > 0) {
          const userHistoryKey = `predictionHistory_${res.data.user.email}`;
          const existingUserHistory = JSON.parse(localStorage.getItem(userHistoryKey)) || [];
          localStorage.setItem(userHistoryKey, JSON.stringify([...globalHistory, ...existingUserHistory]));
          localStorage.removeItem('predictionHistory');
        }

        // Migrate anonymous/global wishlist into this user's account
        const globalWishlist = JSON.parse(localStorage.getItem('wishlist'));
        if (globalWishlist && globalWishlist.length > 0) {
          const userWishlistKey = `wishlist_${res.data.user.email}`;
          const existingUserWishlist = JSON.parse(localStorage.getItem(userWishlistKey)) || [];
          localStorage.setItem(userWishlistKey, JSON.stringify([...globalWishlist, ...existingUserWishlist]));
          localStorage.removeItem('wishlist');
        }

        navigate("/home");
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setErrorMsg(err.response.data.error);
      } else {
        setErrorMsg("Failed to connect to the server.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <nav className="navbar" style={{ marginBottom: '2rem', width: '100%' }}>
        <div className="nav-brand">
          <Link to="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="nav-title">{"< Back to Home"}</span>
          </Link>
        </div>
      </nav>

      <div className="container" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
        <div className="glass-card" style={{ maxWidth: '400px', width: '100%', margin: '0 auto' }}>
          <div className="header-section">
            <h2>Sign Up</h2>
            <p>Join ML Based Style Predictor today!</p>
          </div>

          <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            <div className="input-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                className="form-input"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                className="form-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                className="form-input"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {errorMsg && (
              <div style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.9rem', textAlign: 'center' }}>
                {errorMsg}
              </div>
            )}

            <div className="btn-container" style={{ marginTop: '1rem', marginBottom: '0' }}>
              <button type="submit" className="submit-btn" style={{ width: '100%', justifyContent: 'center' }} disabled={isLoading}>
                {isLoading ? "Creating Account..." : "Sign Up"}
              </button>
            </div>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1rem', color: '#94a3b8', fontSize: '0.9rem' }}>
            Have Account? <Link to="/login" style={{ color: '#c084fc', textDecoration: 'none', fontWeight: 'bold' }}>Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
