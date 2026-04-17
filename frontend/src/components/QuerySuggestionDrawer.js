import React, { useState, useEffect } from 'react';

const QuerySuggestionDrawer = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [type, setType] = useState('Query'); // 'Query' or 'Suggestion'
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });
    const [status, setStatus] = useState({ loading: false, message: '', error: false });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || ''
            }));
        }
    }, [isOpen]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, message: '', error: false });

        try {
            const response = await fetch('http://127.0.0.1:5000/api/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    type,
                    ...formData
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setStatus({ loading: false, message: data.message, error: false });
                setFormData({ ...formData, message: '' });
                setTimeout(() => {
                    setIsOpen(false);
                    setStatus({ loading: false, message: '', error: false });
                }, 3000);
            } else {
                setStatus({ loading: false, message: data.error || 'Something went wrong', error: true });
            }
        } catch (error) {
            setStatus({ loading: false, message: 'Could not connect to server', error: true });
        }
    };

    return (
        <>
            {/* Floating Button */}
            <button className="floating-btn" onClick={() => setIsOpen(true)}>
                <span>💬</span> Query / Suggestion
            </button>

            {/* Drawer Overlay */}
            <div className={`drawer-overlay ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(false)}>
                <div className="side-drawer" onClick={(e) => e.stopPropagation()}>
                    <div className="drawer-header">
                        <h2>{type} Form</h2>
                        <button className="close-drawer" onClick={() => setIsOpen(false)}>✕</button>
                    </div>

                    <div className="drawer-tabs">
                        <button 
                            className={`tab-btn ${type === 'Query' ? 'active' : ''}`}
                            onClick={() => setType('Query')}
                        >
                            Query
                        </button>
                        <button 
                            className={`tab-btn ${type === 'Suggestion' ? 'active' : ''}`}
                            onClick={() => setType('Suggestion')}
                        >
                            Suggestion
                        </button>
                    </div>

                    <form className="drawer-form" onSubmit={handleSubmit}>
                        <div className="fixed-field">
                            <label>To</label>
                            <span>supportstyleai@gmail.com</span>
                        </div>

                        <div className="input-group">
                            <label>Your Name</label>
                            <input 
                                type="text" 
                                name="name" 
                                className="form-input" 
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your name"
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label>Your Email</label>
                            <input 
                                type="email" 
                                name="email" 
                                className="form-input" 
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label>{type} Message</label>
                            <textarea 
                                name="message" 
                                className="form-input" 
                                value={formData.message}
                                onChange={handleChange}
                                placeholder={`Type your ${type.toLowerCase()} here...`}
                                rows="5"
                                style={{ resize: 'none' }}
                                required
                            />
                        </div>

                        {status.message && (
                            <div style={{ 
                                padding: '1rem', 
                                borderRadius: '12px', 
                                background: status.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                                color: status.error ? '#f87171' : '#4ade80',
                                fontSize: '0.9rem',
                                border: `1px solid ${status.error ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)'}`
                            }}>
                                {status.message}
                            </div>
                        )}

                        <button 
                            type="submit" 
                            className="submit-btn drawer-submit" 
                            disabled={status.loading}
                        >
                            {status.loading ? (
                                <div className="spinner"></div>
                            ) : (
                                <>Submit {type}</>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
};

export default QuerySuggestionDrawer;
