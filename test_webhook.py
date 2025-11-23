#!/usr/bin/env python3
"""
Test script to simulate Omi device webhook calls
Run this while your server.py is running to test the integration
"""

import requests
import json
import time

# Server URL (change if your server is running on a different port)
SERVER_URL = "http://localhost:8000/webhook"

def send_test_webhook(data, description):
    """Send a test webhook and display the response"""
    print("\n" + "="*60)
    print(f"📤 SENDING TEST: {description}")
    print("="*60)
    print(f"Data: {json.dumps(data, indent=2)}")
    
    try:
        response = requests.post(SERVER_URL, json=data)
        print(f"\n✅ Response Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Could not connect to server. Is server.py running?")
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
    
    time.sleep(1)  # Small delay between tests

def main():
    print("\n🧪 OMI WEBHOOK TEST SUITE")
    print("="*60)
    print("Make sure server.py is running before testing!")
    print("="*60)
    
    # Test 1: Standard transcript format
    send_test_webhook(
        {
            "transcript": "robot move forward",
            "timestamp": "2025-11-22T10:30:45Z"
        },
        "Standard transcript format (forward command)"
    )
    
    # Test 2: Alternative 'text' field
    send_test_webhook(
        {
            "text": "robot stop",
            "user_id": "test_user",
            "timestamp": "2025-11-22T10:31:00Z"
        },
        "Alternative 'text' field (stop command)"
    )
    
    # Test 3: Segment-based transcript
    send_test_webhook(
        {
            "segments": [
                {"text": "robot", "start": 0.0, "end": 0.5},
                {"text": "dance", "start": 0.6, "end": 1.2}
            ],
            "timestamp": "2025-11-22T10:31:15Z"
        },
        "Segment-based transcript (dance command)"
    )
    
    # Test 4: No trigger word
    send_test_webhook(
        {
            "transcript": "just talking about nothing specific",
            "timestamp": "2025-11-22T10:31:30Z"
        },
        "No trigger word (should not execute command)"
    )
    
    # Test 5: Trigger word but no command
    send_test_webhook(
        {
            "transcript": "robot what are you doing",
            "timestamp": "2025-11-22T10:31:45Z"
        },
        "Trigger word but no recognized command"
    )
    
    # Test 6: Complex nested structure (common in some APIs)
    send_test_webhook(
        {
            "data": {
                "transcription": {
                    "text": "robot forward please"
                }
            },
            "timestamp": "2025-11-22T10:32:00Z"
        },
        "Complex nested structure"
    )
    
    # Test 7: Empty data
    send_test_webhook(
        {},
        "Empty data (edge case)"
    )
    
    print("\n" + "="*60)
    print("✅ TEST SUITE COMPLETE")
    print("="*60)
    print("\nCheck your server.py terminal for detailed debug output!")

if __name__ == "__main__":
    main()

