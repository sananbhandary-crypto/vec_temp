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
CORS(app, resources={r"/*": {"origins": "*"}})

# -----------------------------
# LOAD MODEL + ENCODERS
# -----------------------------
model = joblib.load("best_model.pkl")
encoders = joblib.load("encoders.pkl")

# -----------------------------
# LOAD ORIGINAL DATA (FOR DERIVED OUTPUTS)
# -----------------------------
# Using the final v2 dataset
DATASET_PATH = "fashion_dataset_v2.csv"
original_df = pd.read_csv(DATASET_PATH)

original_df["Brand"] = original_df["Brand"].astype(str).str.lower()
original_df["Category"] = original_df["Category"].astype(str).str.lower()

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
    tier = str(user_data.get("Brand Tier", "Mid-range")).lower()
    
    # Determine the natural usage of the predicted category, fallback to user's input
    cat_usage_map = {
        "t-shirt": "casual", "shirt": "formal", "jeans": "casual", "shorts": "casual",
        "trousers": "formal", "trackpants": "sports", "leggings": "casual",
        "hoodie": "casual", "jacket": "casual", "blazer": "formal",
        "kurti": "ethnic", "dress": "party", "skirt": "party",
        "thermal": "casual", "tank top": "sports", "sweater": "casual",
        "coat": "formal", "kurta": "ethnic", "pyjama": "ethnic",
        "nehru jacket": "ethnic", "salwar": "ethnic", "ethnic jacket": "ethnic"
    }
    usage = cat_usage_map.get(cat.lower(), str(user_data.get("Usage", "Casual")).lower())

    # Smart Brand Mapping based on Usage and Tier
    brand_logic = {
        "sports": {
            "premium": ["Nike", "Adidas", "Puma", "The North Face", "Columbia"],
            "mid-range": ["Reebok", "Jockey"],
            "budget": ["V-Mart", "Reliance Trends"]
        },
        "formal": {
            "premium": ["Ralph Lauren", "Tommy Hilfiger", "Calvin Klein"],
            "mid-range": ["Marks & Spencer", "Zara"],
            "budget": ["Max Fashion", "Pantaloons"]
        },
        "party": {
            "premium": ["Zara", "Mango", "Tommy Hilfiger"],
            "mid-range": ["H&M", "United Colors of Benetton"],
            "budget": ["Max Fashion", "Zudio"]
        },
        "ethnic": {
            "premium": ["FabIndia", "Biba"],
            "mid-range": ["W", "Aurelia", "Global Desi"],
            "budget": ["Reliance Trends", "Max Fashion"]
        },
        "casual": {
            "premium": ["Levi's", "Tommy Hilfiger", "Calvin Klein"],
            "mid-range": ["H&M", "Mango", "Jack & Jones"],
            "budget": ["Zudio", "Max Fashion", "Reliance Trends"]
        }
    }

    # Fallback to Casual if usage is not found
    usage_brands = brand_logic.get(usage, brand_logic["casual"])
    # Fallback to Mid-range if tier is not found
    tier_brands = usage_brands.get(tier, usage_brands["mid-range"])
    
    import random
    return random.choice(tier_brands)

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
    'Garment Part',
    'Sleeve Type'
]

# -----------------------------
# PREDICT ROUTE
# -----------------------------
@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    
    # 1. Extract inputs
    gender_input = str(data.get("Gender", "Unisex")).lower()
    usage_input = str(data.get("Usage", "Casual")).lower()
    budget_input = str(data.get("Budget", "₹1000–₹3000"))
    
    print(f"DEBUG: Received request - Gender: {gender_input}, Usage: {usage_input}, Budget: {budget_input.encode('ascii', 'ignore').decode('ascii')}")
    opt_category = str(data.get("Category", "")).lower()
    opt_color = str(data.get("Color", "")).lower()
    opt_fit = str(data.get("Fit Type", "")).lower()

    # 2. STRICT FILTERING (Apply BEFORE Scoring)
    # --- Base Strict Set: Gender, Occasion, Budget ---
    base_df = original_df.copy()
    
    # 1. Gender Filter (STRICT)
    if gender_input == "men":
        base_df = base_df[base_df["Gender"].astype(str).str.lower().isin(["men", "unisex"])]
    elif gender_input == "women":
        base_df = base_df[base_df["Gender"].astype(str).str.lower().isin(["women", "unisex"])]

    # 2. Occasion Filter (STRICT)
    if usage_input:
        base_df = base_df[base_df["Usage"].astype(str).str.lower() == usage_input]

    # 3. Budget Filter (STRICT)
    min_price, max_price = 0, 1000000
    try:
        clean_budget = budget_input.replace("₹", "").replace(",", "")
        if "–" in clean_budget or "-" in clean_budget:
            parts = clean_budget.split("–") if "–" in clean_budget else clean_budget.split("-")
            min_price = int(parts[0].strip())
            max_price = int(parts[1].strip())
        elif "+" in clean_budget:
            min_price = int(clean_budget.replace("+", "").strip())
    except Exception:
        min_price, max_price = 1000, 3000
    
    base_df = base_df[
        (base_df["Final Price (INR)"] >= min_price) & 
        (base_df["Final Price (INR)"] <= max_price)
    ]

    # --- Flexible Optional Filters: Category, Color, Fit Type ---
    filtered_df = base_df.copy()
    
    # A. Optional Category (Apply only if it doesn't empty results)
    if opt_category and opt_category.strip():
        temp_df = filtered_df[filtered_df["Category"].astype(str).str.lower() == opt_category]
        if not temp_df.empty:
            filtered_df = temp_df
            
    # B. Optional Color
    if opt_color and opt_color.strip():
        temp_df = filtered_df[filtered_df["Color"].astype(str).str.lower() == opt_color]
        if not temp_df.empty:
            filtered_df = temp_df

    # C. Optional Fit
    if opt_fit and opt_fit.strip():
        temp_df = filtered_df[filtered_df["Fit Type"].astype(str).str.lower() == opt_fit]
        if not temp_df.empty:
            filtered_df = temp_df

    # --- Safety Filter (REMOVE IRRELEVANT ITEMS COMPLETELY) ---
    # Apply to whatever we have (filtered_df or base_df)
    def apply_safety(df, gender):
        if gender == "men":
            exclusions = ["heels", "skirt", "dress", "kurti"]
            return df[~df["Category"].astype(str).str.lower().isin(exclusions)]
        elif gender == "women":
            exclusions = ["nehru jacket"]
            return df[~df["Category"].astype(str).str.lower().isin(exclusions)]
        return df

    filtered_df = apply_safety(filtered_df, gender_input)

    # FALLBACK: If filtered_df became empty due to optional filters + safety,
    # revert to base_df + safety
    if filtered_df.empty:
        filtered_df = apply_safety(base_df, gender_input)

    if filtered_df.empty:
        return jsonify({"error": "No matching styles found even in fallback. Try a broader budget or occasion."}), 404

    # 3. Match Scoring & Ranking (Using ONLY filtered_df)
    budget_to_tier = {"₹500–₹1000": "budget", "₹1000–₹3000": "mid-range", "₹3000+": "premium"}
    tier_input = budget_to_tier.get(budget_input, "mid-range")

    ml_input_data = {
        'Gender': gender_input, 'Age Group': 'adults', 'Season': 'all', 'Usage': usage_input,
        'Fit Type': opt_fit if opt_fit else 'regular', 'Color': opt_color if opt_color else 'black',
        'Size': 'm', 'Material': 'cotton', 'Brand Tier': tier_input, 'Garment Part': 'top', 'Sleeve Type': 'short'
    }
    df_input = pd.DataFrame([ml_input_data])[features]
    probs = model.predict_proba(df_input)[0]
    top_3_indices = np.argsort(probs)[-3:][::-1]
    ml_top_categories = [encoders["Category"].inverse_transform([idx])[0].lower() for idx in top_3_indices]

    recommendations = []
    records = filtered_df.to_dict('records')
    
    import urllib.parse

    for row in records:
        score = 0
        reasons = []
        
        row_cat = str(row.get("Category", "")).lower()
        row_usage = str(row.get("Usage", "")).lower()
        row_rating = float(row.get("avg_rating", 4.0))
        
        # Fixing is_trending field (it is numeric 0/1)
        is_trending_val = row.get("is_trending", 0)
        try:
            is_trending = int(float(is_trending_val)) == 1
        except:
            is_trending = False

        # NEW SCORING LOGIC
        # 1. Category match (+50)
        if opt_category and opt_category == row_cat:
            score += 50
            reasons.append("Matches your preferred category")
            
        # 2. ML predicted category match (+40)
        if row_cat in ml_top_categories:
            score += 40
            reasons.append("AI Recommended Style")
            
        # 3. Occasion match (+30)
        if usage_input == row_usage:
            score += 30
            reasons.append("Perfect for the occasion")
            
        # 4. Rating influence (+5 x rating)
        score += (5 * row_rating)
        reasons.append(f"Highly rated: {row_rating}/5")
        
        if is_trending:
            score += 10
            reasons.append("Currently Trending")

        brand_name = str(row.get("Brand", "Brand")).title()
        search_query = f"{brand_name} {gender_input} {row_cat}"
        encoded_prod = urllib.parse.quote(search_query)
        prod_url = f"https://www.google.com/search?tbm=shop&q={encoded_prod}"
        
        recommendations.append({
            "Category": row_cat.title(),
            "Brand": brand_name,
            "Usage": row_usage.title(),
            "Gender": str(row.get("Gender", "")).title(),
            "Price": int(row.get("Final Price (INR)", 0)),
            "Match Score": round(score, 1),
            "Style Tag": str(row.get("style_tag", "")).title(),
            "Season": str(row.get("Season", "")).title(),
            "Reasons": reasons[:3],
            "Product URL": prod_url,
            "Brand URL": f"https://www.google.com/search?btnI=1&q={urllib.parse.quote(brand_name + ' official')}",
            "Image": f"https://source.unsplash.com/featured/?{urllib.parse.quote(row_cat + ' clothing')}"
        })
            
    # 4. FINAL VALIDATION & RANKING (Top 3)
    # Ensure every item matches gender, occasion, and budget (already filtered, but sorting and limiting now)
    recommendations.sort(key=lambda x: x["Match Score"], reverse=True)
    top_3 = recommendations[:3]
    
    if not top_3:
        return jsonify({"error": "No valid matches found after filtering."}), 404

    return jsonify({
        "recommendations": top_3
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