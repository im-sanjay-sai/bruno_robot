# Quick Start Guide - Omi Integration

## 🚀 Getting Started in 3 Steps

### Step 1: Install Dependencies
```bash
cd /Users/sai/Documents/hackthon/droid_strike/test_omi
pip install -r requirements.txt
```

### Step 2: Start the Server
Open a terminal and run:
```bash
python server.py
```

You should see:
```
🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀
🚀 STARTING OMI WEBHOOK SERVER
🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀🚀

📍 Server will run on: http://localhost:8000
📍 Webhook endpoint: http://localhost:8000/webhook
📍 Test endpoint: http://localhost:8000/test

🎧 Waiting for Omi webhooks...
```

**Note:** Using port 8000 to avoid conflicts with macOS AirPlay Receiver.

### Step 3: Test Locally (Optional but Recommended)
Open another terminal and run:
```bash
python test_webhook.py
```

This will send test webhooks to your server. Watch the server terminal for detailed debug output!

## 🌐 Connect Your Omi Device

### Option A: Using ngrok (Recommended)
1. Install ngrok:
   ```bash
   brew install ngrok
   # or download from https://ngrok.com
   ```

2. In a new terminal, expose your server:
   ```bash
   ngrok http 8000
   ```

3. Copy the HTTPS URL (e.g., `https://abc123.ngrok-free.app`)

4. In your Omi app:
   - Go to Settings → Integrations → Webhooks
   - Paste: `https://abc123.ngrok-free.app/webhook`
   - Save

### Option B: Using a Cloud Server
Deploy to a cloud service with a public IP and update your Omi webhook URL accordingly.

## 📊 What You'll See

### When Everything Works:
```
================================================================================
🔔 WEBHOOK CALLED at 2025-11-22 10:30:45.123456
================================================================================
📋 REQUEST METHOD: POST
📨 REQUEST HEADERS:
  Content-Type: application/json
  User-Agent: Omi-Device/1.0
  ...
📄 RAW DATA:
  Raw text: {"transcript": "robot move forward"}
✅ JSON PARSING: SUCCESS
🔍 PARSED JSON DATA:
{
  "transcript": "robot move forward",
  "timestamp": "2025-11-22T10:30:45Z"
}
✅ EXTRACTED TEXT: 'robot move forward'
🎯 CHECKING FOR COMMANDS...
  ✓ Trigger word 'robot' detected!
  → COMMAND DETECTED: FORWARD
🤖 ROBOT EXECUTING: FORWARD
================================================================================
✅ WEBHOOK PROCESSING COMPLETE
================================================================================
```

## 🎤 Voice Commands

Say these phrases into your Omi device:
- **"robot forward"** → Moves robot forward
- **"robot stop"** → Stops robot
- **"robot dance"** → Dance command

**Important:** Must include the trigger word "robot" to avoid accidental triggers!

## 🐛 Troubleshooting

### Server not receiving webhooks?
1. Check ngrok is running: `ngrok http 8000`
2. Verify the URL in Omi app matches ngrok URL
3. Test with curl:
   ```bash
   curl -X POST http://localhost:8000/webhook \
     -H "Content-Type: application/json" \
     -d '{"transcript": "robot forward"}'
   ```

### Can't extract text from webhook?
- Look at the debug output showing the JSON structure
- The server tries these field names automatically:
  - `transcript`
  - `text`
  - `message`
  - `content`
  - `transcription`
  - `speech`
  - `segments`
- If Omi uses a different field name, add it to the `possible_text_fields` list in `server.py`

### Commands not triggering?
- Make sure you say "robot" before the command
- Check the debug output to see what text was extracted
- Verify the command word matches exactly: "forward", "stop", or "dance"

## 📝 Next Steps

1. **Test the integration** with test_webhook.py
2. **Connect your Omi device** using ngrok
3. **Replace the robot control code** in the `move_robot()` function with your actual robot API
4. **Add more commands** by extending the command detection logic
5. **Remove debug logs** once everything works (keep only essential ones)

## 🔧 Customization

### Adding New Commands
Edit `server.py` and add more conditions:
```python
if "robot" in text_lower:
    if "forward" in text_lower:
        move_robot("FORWARD")
    elif "backward" in text_lower:  # NEW COMMAND
        move_robot("BACKWARD")
    elif "turn left" in text_lower:  # NEW COMMAND
        move_robot("TURN_LEFT")
```

### Connecting Your Robot
Replace the `move_robot()` function with actual robot control:
```python
def move_robot(command):
    print(f"🤖 ROBOT EXECUTING: {command}")
    
    if command == "FORWARD":
        your_robot_api.move_forward()
    elif command == "STOP":
        your_robot_api.stop()
    # etc.
```

## 🎉 You're All Set!

Your Omi device is now ready to control your robot via voice commands. Speak into your Omi device and watch the magic happen! 🤖

