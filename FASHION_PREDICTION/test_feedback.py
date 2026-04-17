import json
import urllib.request

# Test data for the feedback form
test_data = {
    "type": "Query",
    "name": "Test User",
    "email": "testuser@example.com",
    "message": "Hello! I am testing the new query/suggestion notification feature. If you receive this, it means the integration is working!"
}

# Backend API endpoint
API_URL = "http://127.0.0.1:5000/api/feedback"

print(f"Sending test feedback to {API_URL}...")

try:
    req = urllib.request.Request(API_URL, data=json.dumps(test_data).encode('utf-8'), 
                                headers={'Content-Type': 'application/json'}, method='POST')
    with urllib.request.urlopen(req) as response:
        result = json.loads(response.read().decode())
        print("✅ SUCCESS!")
        print(f"Server Response: {result.get('message')}")
        print(f"Email Sent Status: {result.get('email_sent')}")
except Exception as e:
    print(f"❌ Error connecting to server or error in backend: {e}")
    print("Ensure the Flask app (app.py) is running on port 5000.")
