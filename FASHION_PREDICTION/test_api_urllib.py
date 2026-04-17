import json
import urllib.request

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

body = json.dumps(data).encode('utf-8')
headers = {'Content-Type': 'application/json'}

try:
    req = urllib.request.Request(url, data=body, headers=headers)
    with urllib.request.urlopen(req) as resp:
        print("Status:", resp.status)
        print("Data:", resp.read().decode('utf-8'))
except Exception as e:
    print("Error:", str(e))
