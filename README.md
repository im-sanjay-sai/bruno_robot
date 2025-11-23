# Omi Device Webhook Integration

This server receives transcripts from your Omi device and processes voice commands.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python server.py
```

3. Expose your local server to the internet (required for Omi device to reach it):
```bash
# Install ngrok if you don't have it: brew install ngrok
ngrok http 8000
```

**Note:** Server runs on port 8000 to avoid conflicts with macOS AirPlay Receiver (which uses port 5000).

4. Configure your Omi device:
   - Go to the Omi app settings
   - Find "Webhook" or "Integration" settings
   - Enter your ngrok URL + /webhook (e.g., `https://abc123.ngrok.io/webhook`)
   - Save the configuration

## Features

### Enhanced Logging
The server now prints extensive debug information:
- ✅ Request method and headers
- ✅ Raw data received
- ✅ Parsed JSON structure
- ✅ All available data fields
- ✅ Text extraction attempts from multiple possible fields
- ✅ Command detection and execution flow

### Endpoints

- `POST /webhook` - Main webhook endpoint for Omi device
- `GET /test` - Test if server is running
- `GET /` - Server info

### Supported Commands

Say these phrases (must include "robot" keyword):
- "robot forward" - Moves forward
- "robot stop" - Stops movement
- "robot dance" - Dance command

## Debug Output

When a webhook is received, you'll see:
```
================================================================================
🔔 WEBHOOK CALLED at 2025-11-22 10:30:45.123456
================================================================================
📋 REQUEST METHOD: POST
📨 REQUEST HEADERS:
  Content-Type: application/json
  ...
📦 CONTENT TYPE: application/json
📄 RAW DATA:
  Raw bytes length: 234
  Raw text: {"transcript": "robot move forward"}...
✅ JSON PARSING: SUCCESS
🔍 PARSED JSON DATA:
{
  "transcript": "robot move forward",
  ...
}
🗂️  DATA STRUCTURE ANALYSIS:
  Type: <class 'dict'>
  Keys: ['transcript', 'timestamp', ...]
🔎 SEARCHING FOR TRANSCRIPT/TEXT...
  ✓ Found field 'transcript': robot move forward
✅ EXTRACTED TEXT: 'robot move forward'
🔤 LOWERCASE TEXT: 'robot move forward'
🎯 CHECKING FOR COMMANDS...
  ✓ Trigger word 'robot' detected!
  → COMMAND DETECTED: FORWARD
🤖 ROBOT EXECUTING: FORWARD
================================================================================
✅ WEBHOOK PROCESSING COMPLETE
================================================================================
```

## Removing Debug Logs Later

Once you've confirmed the integration works, you can remove the extensive print statements and keep only the essential ones.

## Troubleshooting

1. **No webhooks received?**
   - Verify ngrok is running and the URL is correct
   - Check Omi app webhook configuration
   - Test with: `curl http://localhost:8000/test`

2. **Text not extracted?**
   - Check the debug output to see the exact JSON structure
   - The server tries multiple field names: `transcript`, `text`, `message`, `content`, etc.
   - Add more field names to the `possible_text_fields` list if needed

3. **Commands not triggering?**
   - Ensure you say the trigger word "robot"
   - Check the lowercase conversion in debug output

