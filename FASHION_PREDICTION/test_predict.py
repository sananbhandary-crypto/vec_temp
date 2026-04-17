import requests

url = "http://127.0.0.1:5000/predict"
data = {
    "Gender": "Men",
    "Age Group": "Adults",
    "Season": "Summer",
    "Usage": "Casual",
    "Fit Type": "Regular",
    "Color": "Black",
    "Size": "L",
    "Material": "Cotton",
    "Brand Tier": "Mid-range"
}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
