#!/usr/bin/env python3
"""
Test script for bulk dataset upload functionality
"""

import pandas as pd
import requests
import json
import time
from io import StringIO

def create_test_dataset(num_rows=100):
    """Create a test dataset with specified number of rows"""
    import random
    
    data = []
    for i in range(num_rows):
        data.append({
            'student_id': f'STU-{i:04d}',
            'name': f'Student {i+1}',
            'email': f'student{i+1}@university.edu',
            'attendance': random.randint(40, 100),
            'internal_marks': random.randint(30, 95),
            'assignment_delay_days': random.randint(0, 30),
            'fee_delay_days': random.randint(0, 20),
            'engagement_score': random.randint(20, 95),
            'feedback_text': random.choice([
                'I am doing well in my studies.',
                'I feel stressed about my assignments.',
                'The course is challenging but manageable.',
                'I need help with understanding the material.',
                'I am enjoying the learning experience.',
                'I feel overwhelmed with the workload.',
                'The professors are very helpful.',
                'I am struggling to keep up with deadlines.',
                'I am confident about my progress.',
                'I need additional support in some subjects.'
            ])
        })
    
    return pd.DataFrame(data)

def test_bulk_upload():
    """Test the bulk upload endpoint with various scenarios"""
    base_url = "http://localhost:8000"
    
    print("🧪 Testing Bulk Upload Functionality")
    print("=" * 50)
    
    # Test 1: Small dataset (10 rows)
    print("\n📊 Test 1: Small Dataset (10 rows)")
    small_df = create_test_dataset(10)
    csv_buffer = StringIO()
    small_df.to_csv(csv_buffer, index=False)
    
    files = {'file': ('test_small.csv', csv_buffer.getvalue(), 'text/csv')}
    
    try:
        start_time = time.time()
        response = requests.post(f"{base_url}/upload-dataset", files=files, timeout=30)
        end_time = time.time()
        
        print(f"✅ Status: {response.status_code}")
        print(f"⏱️  Time taken: {end_time - start_time:.2f}s")
        
        if response.status_code == 200:
            result = response.json()
            print(f"📈 Processed: {result['processed_students']} students")
            print(f"💾 Saved: {result['saved_to_database']} records")
            print(f"🎯 High Risk: {result['summary']['high_risk_count']}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Exception: {e}")
    
    # Test 2: Medium dataset (500 rows)
    print("\n📊 Test 2: Medium Dataset (500 rows)")
    medium_df = create_test_dataset(500)
    csv_buffer = StringIO()
    medium_df.to_csv(csv_buffer, index=False)
    
    files = {'file': ('test_medium.csv', csv_buffer.getvalue(), 'text/csv')}
    
    try:
        start_time = time.time()
        response = requests.post(f"{base_url}/upload-dataset", files=files, timeout=60)
        end_time = time.time()
        
        print(f"✅ Status: {response.status_code}")
        print(f"⏱️  Time taken: {end_time - start_time:.2f}s")
        
        if response.status_code == 200:
            result = response.json()
            print(f"📈 Processed: {result['processed_students']} students")
            print(f"💾 Saved: {result['saved_to_database']} records")
            print(f"🎯 High Risk: {result['summary']['high_risk_count']}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Exception: {e}")
    
    # Test 3: Large dataset (5000 rows)
    print("\n📊 Test 3: Large Dataset (5000 rows)")
    large_df = create_test_dataset(5000)
    csv_buffer = StringIO()
    large_df.to_csv(csv_buffer, index=False)
    
    files = {'file': ('test_large.csv', csv_buffer.getvalue(), 'text/csv')}
    
    try:
        start_time = time.time()
        response = requests.post(f"{base_url}/upload-dataset", files=files, timeout=120)
        end_time = time.time()
        
        print(f"✅ Status: {response.status_code}")
        print(f"⏱️  Time taken: {end_time - start_time:.2f}s")
        
        if response.status_code == 200:
            result = response.json()
            print(f"📈 Processed: {result['processed_students']} students")
            print(f"💾 Saved: {result['saved_to_database']} records")
            print(f"🎯 High Risk: {result['summary']['high_risk_count']}")
            print(f"📊 High Risk %: {result['summary']['high_risk_percentage']}%")
            print(f"🎪 Top Risk Factor: {result['summary']['top_risk_factor']}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Exception: {e}")
    
    # Test 4: Invalid file format
    print("\n📊 Test 4: Invalid File Format")
    invalid_data = "invalid,csv,format\nbad,data,here"
    files = {'file': ('invalid.txt', invalid_data, 'text/plain')}
    
    try:
        response = requests.post(f"{base_url}/upload-dataset", files=files, timeout=30)
        print(f"✅ Status: {response.status_code}")
        if response.status_code != 200:
            print(f"✅ Correctly rejected invalid format")
        else:
            print(f"❌ Should have rejected invalid format")
    except Exception as e:
        print(f"❌ Exception: {e}")
    
    # Test 5: Missing required columns
    print("\n📊 Test 5: Missing Required Columns")
    bad_df = pd.DataFrame({
        'student_id': ['STU-001', 'STU-002'],
        'attendance': [80, 90],
        # Missing other required columns
    })
    csv_buffer = StringIO()
    bad_df.to_csv(csv_buffer, index=False)
    
    files = {'file': ('missing_columns.csv', csv_buffer.getvalue(), 'text/csv')}
    
    try:
        response = requests.post(f"{base_url}/upload-dataset", files=files, timeout=30)
        print(f"✅ Status: {response.status_code}")
        if response.status_code != 200:
            print(f"✅ Correctly rejected missing columns")
        else:
            print(f"❌ Should have rejected missing columns")
    except Exception as e:
        print(f"❌ Exception: {e}")
    
    # Test 6: Test analytics endpoint
    print("\n📊 Test 6: Analytics Endpoint")
    try:
        response = requests.get(f"{base_url}/institutional-analytics", timeout=30)
        print(f"✅ Status: {response.status_code}")
        if response.status_code == 200:
            analytics = response.json()
            print(f"📈 Total Students: {analytics['total_students']}")
            print(f"🎯 High Risk Count: {analytics['high_risk_count']}")
            print(f"📊 Avg Risk Score: {analytics['institutional_average_risk']}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Exception: {e}")
    
    # Test 7: Test high risk students endpoint
    print("\n📊 Test 7: High Risk Students Endpoint")
    try:
        response = requests.get(f"{base_url}/high-risk-students?limit=10", timeout=30)
        print(f"✅ Status: {response.status_code}")
        if response.status_code == 200:
            high_risk = response.json()
            print(f"🎯 High Risk Students Found: {len(high_risk)}")
            if high_risk:
                print(f"📈 Top Risk Score: {high_risk[0]['final_risk_score']}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Exception: {e}")
    
    print("\n" + "=" * 50)
    print("🏁 Bulk Upload Testing Complete!")

if __name__ == "__main__":
    test_bulk_upload()
