from flask import Flask, request, jsonify
import json
from datetime import datetime

app = Flask(__name__)

# REPLACE THIS with your actual robot control code
def move_robot(command):
    print(f"🤖 ROBOT EXECUTING: {command}")
    # Example: my_robot.move_forward()
    # if "forward" in command: robot.forward()
    # if "stop" in command: robot.stop()

@app.route('/webhook', methods=['POST', 'GET'])
def handle_omi_webhook():
    print("\n" + "="*80)
    print(f"🔔 WEBHOOK CALLED at {datetime.now().strftime('%Y-%m-%d %H:%M:%S.%f')}")
    print("="*80)
    
    # Log request method
    print(f"📋 REQUEST METHOD: {request.method}")
    
    # Log all headers
    print("\n📨 REQUEST HEADERS:")
    for header, value in request.headers.items():
        print(f"  {header}: {value}")
    
    # Log content type
    print(f"\n📦 CONTENT TYPE: {request.content_type}")
    
    # Log raw data
    print("\n📄 RAW DATA:")
    raw_data = request.get_data(as_text=True)
    print(f"  Raw bytes length: {len(request.get_data())}")
    print(f"  Raw text: {raw_data[:500]}...")  # First 500 chars
    
    # Try to parse JSON
    data = None
    try:
        data = request.json
        print("\n✅ JSON PARSING: SUCCESS")
        print("\n🔍 PARSED JSON DATA:")
        print(json.dumps(data, indent=2, default=str))
    except Exception as e:
        print(f"\n❌ JSON PARSING FAILED: {e}")
        print("  Attempting to parse as form data...")
        data = request.form.to_dict()
        print(f"  Form data: {data}")
    
    # Log query parameters
    if request.args:
        print("\n🔗 QUERY PARAMETERS:")
        for key, value in request.args.items():
            print(f"  {key}: {value}")
    
    # Explore data structure
    if data:
        print("\n🗂️  DATA STRUCTURE ANALYSIS:")
        print(f"  Type: {type(data)}")
        if isinstance(data, dict):
            print(f"  Keys: {list(data.keys())}")
            for key, value in data.items():
                print(f"  - {key}: {type(value).__name__} = {str(value)[:100]}")
        elif isinstance(data, list):
            print(f"  List length: {len(data)}")
            if len(data) > 0:
                print(f"  First item type: {type(data[0])}")
                print(f"  First item: {data[0]}")
    
    # Try to extract transcript/text from various possible fields
    print("\n🔎 SEARCHING FOR TRANSCRIPT/TEXT...")
    text = None
    possible_text_fields = ['transcript', 'text', 'message', 'content', 'transcription', 'speech', 'segments']
    
    if isinstance(data, dict):
        for field in possible_text_fields:
            if field in data:
                print(f"  ✓ Found field '{field}': {data[field]}")
                if isinstance(data[field], str) and data[field]:
                    text = data[field]
                    print(f"  → Using '{field}' as text source")
                    break
                elif isinstance(data[field], list):
                    print(f"  → Field '{field}' is a list with {len(data[field])} items")
                    # Try to extract text from list (common in segment-based transcripts)
                    if len(data[field]) > 0:
                        if isinstance(data[field][0], dict) and 'text' in data[field][0]:
                            text = ' '.join([seg.get('text', '') for seg in data[field]])
                            print(f"  → Extracted text from segments: {text}")
                            break
    
    # Log extracted text
    if text:
        print(f"\n✅ EXTRACTED TEXT: '{text}'")
        print(f"   Length: {len(text)} characters")
        
        # Process the text
        text_lower = text.lower()
        print(f"\n🔤 LOWERCASE TEXT: '{text_lower}'")
        
        # Look for commands
        print("\n🎯 CHECKING FOR COMMANDS...")
        if "robot" in text_lower:
            print("  ✓ Trigger word 'robot' detected!")
            if "forward" in text_lower:
                print("  → COMMAND DETECTED: FORWARD")
                move_robot("FORWARD")
            elif "stop" in text_lower:
                print("  → COMMAND DETECTED: STOP")
                move_robot("STOP")
            elif "dance" in text_lower:
                print("  → COMMAND DETECTED: DANCE")
                move_robot("DANCE")
            else:
                print("  ⚠️  Trigger word found but no recognized command")
        else:
            print("  ⚠️  No trigger word 'robot' found in text")
    else:
        print("\n⚠️  NO TEXT EXTRACTED - Cannot process command")
    
    print("\n" + "="*80)
    print("✅ WEBHOOK PROCESSING COMPLETE")
    print("="*80 + "\n")
    
    return jsonify({
        "status": "success",
        "received": True,
        "extracted_text": text,
        "timestamp": datetime.now().isoformat()
    }), 200

@app.route('/test', methods=['GET'])
def test_endpoint():
    print("\n🧪 TEST ENDPOINT CALLED")
    return jsonify({
        "status": "server is running",
        "timestamp": datetime.now().isoformat(),
        "message": "Omi webhook integration is ready!"
    }), 200

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        "message": "Omi Webhook Server",
        "endpoints": {
            "/webhook": "POST - Receive Omi device webhooks",
            "/test": "GET - Test server status"
        }
    }), 200

if __name__ == '__main__':
    PORT = 8000  # Changed from 5000 to avoid conflicts with macOS AirPlay Receiver
    
    print("\n" + "🚀"*40)
    print("🚀 STARTING OMI WEBHOOK SERVER")
    print("🚀"*40)
    print(f"\n📍 Server will run on: http://localhost:{PORT}")
    print(f"📍 Webhook endpoint: http://localhost:{PORT}/webhook")
    print(f"📍 Test endpoint: http://localhost:{PORT}/test")
    print(f"\n⏰ Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("\n💡 Make sure to expose this endpoint (use ngrok or similar) for external access")
    print(f"   Example: ngrok http {PORT}")
    print("\n🎧 Waiting for Omi webhooks...\n")
    
    app.run(host='0.0.0.0', port=PORT, debug=True)