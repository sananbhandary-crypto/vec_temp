import requests

url = "http://127.0.0.1:5000/predict"

data = {
    "Gender": "men",
    "Age Group": "adults",
    "Season": "summer",
    "Usage": "casual",
    "Fit Type": "regular",
    "Brand": "mango",
    "Color": "black",
    "Size": "m",
    "Final Price (INR)": 1200
}

response = requests.post(url, json=data)

print("Status Code:", response.status_code)
print("Response:", response.json())
