import requests
import json

url = "http://127.0.0.1:5000/predict"
data = {
    "Gender": "Men",
    "Age Group": "Adults",
    "Season": "Summer",
    "Usage": "Casual",
    "Fit Type": "Regular",
    "Color": "Blue",
    "Size": "L",
    "Material": "Cotton",
    "Brand Tier": "Mid-range",
    "Garment Part": "Top",
    "Sleeve Type": "Short",
    "Formality": "1"
}

try:
    response = requests.post(url, json=data)
    print("Status Code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Error:", str(e))
