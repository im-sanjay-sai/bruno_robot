# Complete Setup Guide

## 🎉 Project Structure Complete!

All code has been generated and is ready to use. Follow these steps to get everything running.

## 📁 What Was Created

```
test_omi/
├── convex/                    # Backend (Convex serverless functions)
│   ├── schema.ts             # Database schema
│   ├── http.ts               # Webhook endpoint for Omi device
│   ├── openai.ts             # OpenAI Assistants API integration
│   ├── transcripts.ts        # Transcript management
│   ├── commands.ts           # Robot command handling
│   └── robot.ts              # Robot state management
├── src/                       # Frontend (React + Vite)
│   ├── components/
│   │   ├── RobotSimulator.tsx      # Canvas-based robot visualization
│   │   └── RobotSimulator.css      # Simulator styles
│   ├── App.tsx               # Main app component
│   ├── App.css               # App styles
│   ├── main.tsx              # React entry point
│   └── index.css             # Global styles
├── server.py                  # Original Flask server (keep for reference)
├── package.json              # Node dependencies
├── tsconfig.json             # TypeScript config
├── vite.config.ts            # Vite config
├── index.html                # HTML entry point
├── env.example               # Environment variables template
├── DEPLOYMENT.md             # Detailed deployment guide
└── SETUP_GUIDE.md            # This file
```

## 🚀 Quick Start (5 Steps)

### Step 1: Initialize Convex

```bash
npx convex dev
```

This will:
- Prompt you to login/create a Convex account
- Create a new project
- Generate necessary files in `.convex/`
- Give you a deployment URL

**Save this URL!** You'll need it for the next step.

### Step 2: Create .env.local File

```bash
# Copy the example file
cp env.example .env.local
```

Edit `.env.local` and add your Convex URLs:
```
VITE_CONVEX_URL=https://your-actual-deployment-url.convex.cloud   # React + Convex client
CONVEX_SITE_URL=https://your-actual-deployment-url.convex.site    # HTTP/webhook endpoints
ENABLE_OPENAI=false                                               # turn true when ready for OpenAI
```
> ⚠️ Convex uses two domains: `.convex.cloud` for the realtime client APIs and
> `.convex.site` for HTTP actions. Use the same slug for both lines and only
> change the suffix. Keep `ENABLE_OPENAI=false` for log-only mode; set it to
> `true` (in your Convex env vars) once you're ready to call OpenAI.

### Step 3: Set OpenAI API Key in Convex

1. Go to https://dashboard.convex.dev
2. Select your project
3. Navigate to: Settings → Environment Variables
4. Add: `OPENAI_API_KEY` = `your-openai-api-key`

Get your API key from: https://platform.openai.com/api-keys

### Step 4: Start the Development Servers

You need TWO terminals:

**Terminal 1 - Convex Backend:**
```bash
npx convex dev
```
Leave this running!

**Terminal 2 - React Frontend:**
```bash
npm run dev
```

### Step 5: Open the UI

Visit: http://localhost:5173

You should see:
- 🤖 Robot simulator with a grid
- Control buttons (Forward, Left, Right, etc.)
- Robot status panel
- Real-time transcript and command history

## 🧪 Testing

### Test 1: Manual Controls

1. Open http://localhost:5173
2. Click "Forward" button
3. Watch the robot move on the grid
4. Try other commands: Left, Right, Backward, Dance

### Test 2: Convex Functions

Check the Convex dashboard:
1. Go to https://dashboard.convex.dev
2. Select your project
3. View "Functions" → See your mutations and queries
4. View "Data" → See your database tables

### Test 3: Omi Webhook Integration

**Option A: Use curl (Quick Test)**
```bash
curl -X POST https://your-deployment-url.convex.site/receiveOmiWebhook \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test123",
    "segments": [{
      "text": "robot move forward",
      "speaker": "SPEAKER_0",
      "speaker_id": 0,
      "id": "test-segment-1"
    }]
  }'
```

**Option B: Connect Real Omi Device**

1. In Omi app → Settings → Integrations → Webhook
2. Enter: `https://your-deployment-url.convex.site/receiveOmiWebhook`
3. Save
4. Speak: "robot move forward"
5. Watch the UI update in real-time!

## 🔍 How It Works

```
You speak → Omi Device
              ↓
         Omi transcribes speech
              ↓
         Webhook → Convex HTTP Action
              ↓
         Store transcript in DB
              ↓
         Send to OpenAI Assistants API
              ↓
         OpenAI extracts command with function calling
              ↓
         Store command in DB
              ↓
         Execute command (update robot position)
              ↓
         React UI auto-updates (Convex real-time!)
```

## 📊 Features Implemented

### ✅ Backend (Convex)
- [x] HTTP webhook endpoint for Omi device
- [x] OpenAI Assistants API integration with function calling
- [x] Automatic conversation thread management per session
- [x] Transcript storage and processing
- [x] Robot command extraction and execution
- [x] Simulated robot movement (x, y, rotation)
- [x] Real-time database with automatic UI updates

### ✅ Frontend (React)
- [x] Canvas-based robot simulator
- [x] Real-time position visualization
- [x] Manual control buttons
- [x] Command history display
- [x] Transcript viewer
- [x] Robot status panel
- [x] Beautiful gradient UI with animations

### ✅ OpenAI Integration
- [x] Assistants API with thread persistence
- [x] Function calling for command extraction
- [x] Natural language understanding
- [x] Context-aware conversation history

## 🔧 Customization

### Add More Commands

Edit `convex/openai.ts` and `convex/commands.ts`:

1. Add command to OpenAI function definition
2. Add execution logic in `executeCommandInternal()`
3. Commands automatically available in UI!

### Change Robot Appearance

Edit `src/components/RobotSimulator.tsx`:
- Modify `drawRobot()` function
- Change colors, shapes, or add animations

### Adjust Grid Size

In `RobotSimulator.tsx`:
- Change `gridSize` constant
- Adjust canvas dimensions

## 🐛 Troubleshooting

### "Convex URL not found"
- Make sure you created `.env.local`
- Restart the React dev server (`npm run dev`)

### "OPENAI_API_KEY not set"
- Add it in Convex dashboard (Settings → Environment Variables)
- Wait a minute for it to sync
- Check the logs in Convex dashboard

### Webhook not working
- Check Convex logs: Dashboard → Logs
- Verify URL in Omi app settings
- Test with curl command above

### Robot not moving
- Check browser console for errors
- Verify Convex dev server is running
- Check Convex dashboard → Data → robotState table

### Type errors
- Run: `npx convex dev` to generate types
- Restart your editor/IDE

## 📚 Next Steps

### Production Deployment

See `DEPLOYMENT.md` for complete production deployment guide.

Quick version:
```bash
# Deploy Convex backend
npx convex deploy

# Build React frontend
npm run build

# Deploy frontend to Vercel/Netlify/etc.
```

### Connect Real Robot

When your robot hardware is ready:

1. Edit `convex/commands.ts`
2. Find `executeCommandInternal()` function
3. Replace simulated position updates with real API calls:

```typescript
// Instead of:
newY += distance;

// Do:
await fetch('http://your-robot-api/move', {
  method: 'POST',
  body: JSON.stringify({ direction: 'forward', distance })
});
```

### Optimize Costs

- Monitor OpenAI API usage in dashboard
- Consider caching common commands
- Implement rate limiting on webhook
- Use GPT-3.5-turbo for lower costs (change in `openai.ts`)

## 🎓 Learning Resources

- **Convex Docs**: https://docs.convex.dev
- **OpenAI Assistants**: https://platform.openai.com/docs/assistants
- **React**: https://react.dev
- **Omi Integration**: Check your Omi app documentation

## ✨ You're All Set!

Everything is ready to go. Just follow the Quick Start steps above and you'll have a working voice-controlled robot simulator!

Need help? Check:
1. Convex dashboard logs
2. Browser console
3. Terminal output from both dev servers

Happy coding! 🚀🤖
