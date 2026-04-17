from flask import Flask, request, jsonify
import pandas as pd
import joblib
from flask_cors import CORS
import sqlite3
import json
import os
from werkzeug.security import generate_password_hash, check_password_hash

import numpy as np
import traceback
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
CORS(app)

# -----------------------------
# LOAD MODEL + ENCODERS
# -----------------------------
model = joblib.load("best_model.pkl")
encoders = joblib.load("encoders.pkl")

# -----------------------------
# LOAD ORIGINAL DATA (FOR DERIVED OUTPUTS)
# -----------------------------
# Using the final (2) dataset
DATASET_PATH = "fashion_dataset_final (2).csv"
original_df = pd.read_csv(DATASET_PATH)

original_df["Brand"] = original_df["Brand"].str.lower()

# Mapping for broader classification if needed
category_mapping = {
    "T-Shirt": "Topwear", "Shirt": "Topwear", "Polo": "Topwear", "Top": "Topwear", "Quick-dry Shirt": "Topwear", "Tank Top": "Topwear", "Thermal": "Topwear",
    "Jeans": "Bottomwear", "Shorts": "Bottomwear", "Trousers": "Bottomwear", "Trackpants": "Bottomwear", "Leggings": "Bottomwear", "Skirt": "Bottomwear",
    "Jacket": "Outerwear", "Hoodie": "Outerwear", "Sweater": "Outerwear", "Coat": "Outerwear", "Light Jacket": "Outerwear", "Raincoat": "Outerwear",
    "Blazer": "Formalwear",
    "Shoes": "Footwear", "Sneakers": "Footwear",
    "Cap": "Accessories", "Hat": "Accessories", "Bag": "Accessories",
    "Kurti": "Ethnicwear",
    "Dress": "Dresses"
}

# -----------------------------
# DERIVED FUNCTIONS
# -----------------------------

def get_brand_tier(brand):
    brand = brand.lower()
    row = original_df[original_df["Brand"] == brand]
    if not row.empty:
        return row["Brand Tier"].mode()[0]
    return "Mid-range"

def get_rating(cat):
    rows = original_df[original_df["Category"] == cat]
    if not rows.empty:
        return round(rows["Rating"].mean(), 1)
    return 4.2

def get_suggested_brand(cat, user_data):
    mask = original_df["Category"].str.lower() == cat.lower()
    filtered = original_df[mask]
    
    # Strictly filter by complementary features to get "related" results
    for feature in ['Usage', 'Gender', 'Brand Tier', 'Season']:
        if feature in user_data and user_data[feature]:
            val = str(user_data[feature]).lower()
            temp = filtered[filtered[feature].astype(str).str.lower() == val]
            if not temp.empty:
                filtered = temp
    
    if not filtered.empty:
        return filtered["Brand"].mode()[0].title()
    return "Fashion Brand"

def get_estimated_price(cat, user_data):
    mask = original_df["Category"].str.lower() == cat.lower()
    filtered = original_df[mask]
    
    for feature in ['Usage', 'Gender', 'Brand Tier']:
        if feature in user_data and user_data[feature]:
            val = str(user_data[feature]).lower()
            temp = filtered[filtered[feature].astype(str).str.lower() == val]
            if not temp.empty:
                filtered = temp
    
    if not filtered.empty:
        return int(filtered["Final Price (INR)"].median())
    return 1500

# -----------------------------
# FEATURES
# -----------------------------
features = [
    'Gender',
    'Age Group',
    'Season',
    'Usage',
    'Fit Type',
    'Color',
    'Size',
    'Material',
    'Brand Tier',
    'Garment Part'
]

# -----------------------------
# PREDICT ROUTE
# -----------------------------
@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    
    # Lowercase inputs for the model
    input_data = {k: str(v).lower() for k, v in data.items() if k in features}
    
    # Validation
    missing = [f for f in features if f not in input_data or not input_data[f].strip()]
    if missing:
        return jsonify({
            "error": f"Missing input for: {', '.join(missing)}",
            "missing_fields": missing
        }), 400

    df_input = pd.DataFrame([input_data])[features]

    # Get class probabilities
    probs = model.predict_proba(df_input)[0]
    
    # Get top 5 indices
    top_indices = np.argsort(probs)[-5:][::-1]
    
    recommendations = []
    # Normalize category mapping for case-insensitive lookup
    normalized_mapping = {k.lower(): v for k, v in category_mapping.items()}

    for idx in top_indices:
        prob = probs[idx]
        cat_name = encoders["Category"].inverse_transform([idx])[0]
        
        # Consistent lookup
        main_cat = normalized_mapping.get(cat_name.lower(), "Fashion")
        
        # Pass input_data to help refine matches based on Gender, Usage, etc.
        brand = get_suggested_brand(cat_name, input_data)
        price = get_estimated_price(cat_name, input_data)
        rating = get_rating(cat_name)
        
        recommendations.append({
            "Category": cat_name,
            "Main Category": main_cat,
            "Brand": brand,
            "Price": price,
            "Rating": rating,
            "Confidence": round(prob * 100, 1),
            "Brand Tier": input_data.get("Brand Tier", "Mid-range").title()
        })

    return jsonify({
        "primary": recommendations[0],
        "wishlist": recommendations[1:],
        "all_recommendations": recommendations
    })


# -----------------------------
# AUTHENTICATION ROUTES
# -----------------------------
def init_db():
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route("/signup", methods=["POST"])
def signup():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({"error": "Missing required fields"}), 400

    hashed_password = generate_password_hash(password)

    try:
        conn = sqlite3.connect('users.db')
        c = conn.cursor()
        c.execute("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", (name, email, hashed_password))
        conn.commit()
        conn.close()
        return jsonify({"message": "User created successfully", "user": {"name": name, "email": email}}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already exists"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Missing required fields"}), 400

    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute("SELECT name, password FROM users WHERE email = ?", (email,))
    user = c.fetchone()
    conn.close()

    if user and check_password_hash(user[1], password):
        return jsonify({"message": "Login successful", "user": {"name": user[0], "email": email}}), 200
    else:
        return jsonify({"error": "Invalid email or password"}), 401

def send_email_notification(feedback_type, name, email, message):
    """
    Helper function to send email notification.
    Note: Requires SENDER_EMAIL and SENDER_PASSWORD environment variables or direct values.
    """
    recipient = "supportstyleai@gmail.com"
    
    # These should ideally be set in environment variables for security
    sender_email = os.getenv('SENDER_EMAIL', 'supportstyleai@gmail.com') 
    sender_password = os.getenv('SENDER_PASSWORD', '') # Use Gmail App Password

    if not sender_password:
        print("Skipping email send: SENDER_PASSWORD not set.")
        return False

    try:
        msg = MIMEMultipart()
        msg['From'] = f"Fashion Predictor <{sender_email}>"
        msg['To'] = recipient
        msg['Subject'] = f"Alert: New {feedback_type} from {name}"

        body = f"""
        You have received a new {feedback_type.lower()} through the Fashion Predictor portal.
        
        DETAILS:
        ------------------------------------------
        Type: {feedback_type}
        Name: {name}
        User Email: {email}
        
        MESSAGE:
        {message}
        ------------------------------------------
        Sent from: Fashion Prediction & Recommendation System
        """
        msg.attach(MIMEText(body, 'plain'))

        # Standard Gmail SMTP configuration
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(sender_email, sender_password)
        text = msg.as_string()
        server.sendmail(sender_email, recipient, text)
        server.quit()
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False

@app.route("/api/feedback", methods=["POST"])
def feedback():
    data = request.json
    feedback_type = data.get('type', 'Query')
    name = data.get('name')
    email = data.get('email')
    message = data.get('message')

    if not name or not email or not message:
        return jsonify({"error": "Missing required fields"}), 400

    # 1. Save to Database
    try:
        conn = sqlite3.connect('users.db')
        c = conn.cursor()
        c.execute("INSERT INTO feedback (type, name, email, message) VALUES (?, ?, ?, ?)", 
                 (feedback_type, name, email, message))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"DB Error: {e}")

    # 2. Send Email Notification
    email_sent = send_email_notification(feedback_type, name, email, message)

    return jsonify({
        "status": "success",
        "message": f"Thank you! Your {feedback_type.lower()} has been submitted and sent to our support team.",
        "email_sent": email_sent
    }), 200

@app.route("/api/metrics", methods=["GET"])
def get_metrics():
    try:
        with open("metrics.json", "r") as f:
            data = json.load(f)
        return jsonify(data), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# -----------------------------
# HOME ROUTE
# -----------------------------
@app.route("/")
def home():
    return "API WORKING "

# -----------------------------
# RUN APP
# -----------------------------
if __name__ == "__main__":
    app.run(debug=True)