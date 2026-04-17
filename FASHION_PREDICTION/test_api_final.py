import json
import urllib.request
import urllib.error

url = "http://127.0.0.1:5000/predict"
# Reduced feature set (no Sleeve Type, Formality)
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
    "Garment Part": "Top"
}

body = json.dumps(data).encode('utf-8')
headers = {'Content-Type': 'application/json'}

try:
    req = urllib.request.Request(url, data=body, headers=headers)
    with urllib.request.urlopen(req) as resp:
        print("Status:", resp.status)
        print("Data:", resp.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    print("Response Body:", e.read().decode('utf-8'))
except Exception as e:
    print("Error:", str(e))
