#!/usr/bin/env python3
"""
Test script for GravityShield API
"""

import requests
import json

def test_prediction():
    """Test the prediction endpoint"""
    url = "http://localhost:8000/predict-risk"
    
    test_payload = {
        "attendance": 65,
        "internal_marks": 58,
        "assignment_delay_days": 4,
        "fee_delay_days": 10,
        "engagement_score": 45,
        "feedback_text": "I feel stressed and unable to focus on studies."
    }
    
    try:
        print("Testing prediction endpoint...")
        response = requests.post(url, json=test_payload, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Prediction successful!")
            print(f"Risk Category: {result.get('risk_category')}")
            print(f"Risk Score: {result.get('final_risk_score')}")
            print(f"Student ID: {result.get('student_id')}")
        else:
            print(f"❌ Error: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection Error: Backend server is not running")
    except Exception as e:
        print(f"❌ Error: {e}")

def test_health():
    """Test the health endpoint"""
    url = "http://localhost:8000/health"
    
    try:
        print("\nTesting health endpoint...")
        response = requests.get(url, timeout=5)
        
        if response.status_code == 200:
            print("✅ Health check passed")
        else:
            print(f"❌ Health check failed: {response.text}")
            
    except Exception as e:
        print(f"❌ Health check error: {e}")

if __name__ == "__main__":
    test_health()
    test_prediction()
