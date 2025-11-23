# Omi Robot Control System - Convex Edition

A complete voice-controlled robot system using Omi device, OpenAI Assistants API, and Convex real-time backend.

## 🌟 What's Been Built

### 1. Convex Backend (Serverless)
- **Webhook Endpoint**: Receives transcripts from Omi device
- **OpenAI Integration**: Uses Assistants API with function calling for natural language command extraction
- **Thread Management**: Maintains conversation history per session automatically
- **Database**: Real-time storage for transcripts, commands, robot state
- **Robot Simulation**: Tracks position, rotation, and status

### 2. React Frontend
- **Robot Simulator**: Canvas-based visualization with grid
- **Real-time Updates**: Automatically updates when commands execute (no polling!)
- **Manual Controls**: Buttons for testing without voice
- **Status Dashboard**: Shows position, rotation, battery, command history
- **Transcript Viewer**: See what Omi is hearing in real-time

### 3. OpenAI Assistants API
- **Smart Command Extraction**: Understands natural language
  - "move forward" = forward command
  - "go ahead 3 meters" = forward with distance parameter
  - "turn left" = left command
- **Context Aware**: Remembers conversation per session
- **Function Calling**: Structured output for robot commands

## 🎯 Supported Commands

Voice commands (say these to your Omi device):
- **"robot move forward"** → Move forward 1 unit
- **"robot go forward 3 meters"** → Move forward 3 units
- **"robot turn left"** → Rotate 90° left
- **"robot turn right"** → Rotate 90° right
- **"robot move backward"** → Move backward 1 unit
- **"robot stop"** → Stop all movement
- **"robot dance"** → Trigger dance animation

## 🚀 Quick Start

```bash
# 1. Initialize Convex (creates account if needed)
npx convex dev

# 2. Create .env.local with your Convex URL
cp env.example .env.local
# Edit .env.local and add your Convex deployment URL

# 3. Add OpenAI API key in Convex dashboard
# Go to https://dashboard.convex.dev
# Settings → Environment Variables → Add OPENAI_API_KEY

# 4. Start development (needs 2 terminals)
# Terminal 1:
npx convex dev

# Terminal 2:
npm run dev

# 5. Open http://localhost:5173
```

See `SETUP_GUIDE.md` for detailed instructions.

## 📁 Project Structure

```
convex/
  schema.ts          - Database tables definition
  http.ts            - Webhook endpoint (replaces Flask)
  openai.ts          - OpenAI Assistants API integration
  transcripts.ts     - Transcript storage and retrieval
  commands.ts        - Command execution logic
  robot.ts           - Robot state management

src/
  components/
    RobotSimulator.tsx - Canvas visualization
  App.tsx            - Main React component
  main.tsx           - Entry point with Convex provider

server.py            - Original Flask server (for reference)
```

## 🔄 Data Flow

1. **User speaks** → Omi device
2. **Omi transcribes** → Sends webhook to Convex
3. **Convex receives** → Stores transcript in database
4. **OpenAI processes** → Extracts command using Assistants API
5. **Command executes** → Updates robot position in database
6. **UI updates** → React automatically re-renders (Convex magic!)

## 💡 Key Features

### Real-time Everything
- No polling required!
- UI updates instantly when data changes
- Uses Convex's reactive queries

### Conversation Memory
- OpenAI threads persist per session
- Robot remembers context across commands
- "Turn right" after "move forward" works naturally

### Simulated Movement
- X/Y coordinate tracking
- 4-direction rotation (0°, 90°, 180°, 270°)
- Visual feedback on canvas grid
- Ready to swap with real robot API

## 🔌 Connecting Your Omi Device

1. Get your Convex deployment URL from `npx convex dev`
2. Open Omi app → Settings → Integrations → Webhook
3. Enter: `https://your-deployment.convex.site/receiveOmiWebhook`
4. Save
5. Start speaking commands!

## 🧪 Testing Without Omi

### Manual Controls
Use the buttons in the UI to test robot movement.

### curl Test
```bash
curl -X POST https://your-deployment.convex.site/receiveOmiWebhook \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test",
    "segments": [{
      "text": "robot move forward",
      "speaker": "SPEAKER_0",
      "speaker_id": 0
    }]
  }'
```

## 📊 Monitoring

### Convex Dashboard
- **Logs**: See all webhook calls and function executions
- **Data Browser**: View database tables in real-time
- **Functions**: Monitor mutations, queries, and actions
- **Metrics**: Track performance and usage

Access at: https://dashboard.convex.dev

## 🎨 Customization

### Add New Commands

1. Edit `convex/openai.ts`:
   - Add to function definition
   - Update instructions

2. Edit `convex/commands.ts`:
   - Add case in `executeCommandInternal()`
   - Implement movement logic

### Change Robot Appearance

Edit `src/components/RobotSimulator.tsx`:
- Modify `drawRobot()` function
- Change colors, size, shape

### Adjust Movement

Edit `convex/commands.ts`:
- Change distance calculations
- Modify rotation angles
- Add acceleration/deceleration

## 🚢 Production Deployment

```bash
# Deploy Convex backend
npx convex deploy

# Build React app
npm run build

# Deploy to hosting (Vercel/Netlify/etc)
```

See `DEPLOYMENT.md` for complete production guide.

## 🤖 Connecting Real Robot

When ready, edit `convex/commands.ts`:

```typescript
// Replace simulated movement:
// newY += distance;

// With real API call:
await fetch('http://your-robot-ip/api/move', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    command: 'forward',
    distance: distance
  })
});
```

## 📈 Costs

### Convex
- Free tier: 1M function calls/month
- Generous limits for hobby projects
- https://www.convex.dev/pricing

### OpenAI
- Assistants API: ~$0.01 per 1K tokens
- GPT-4 Turbo: ~$0.01-0.03 per call
- Monitor usage: https://platform.openai.com/usage

### Total Estimate
- Light use: < $5/month
- Medium use: $10-20/month
- Consider GPT-3.5-turbo for lower costs

## 🆚 Comparison with Flask Version

| Feature | Flask (Old) | Convex (New) |
|---------|-------------|--------------|
| Hosting | Manual server | Serverless |
| Database | None | Built-in |
| Real-time | Manual websockets | Automatic |
| Scaling | Manual | Auto-scales |
| LLM Integration | None | OpenAI Assistants |
| Context Memory | None | Per-session threads |
| UI Updates | Polling needed | Reactive queries |
| Deployment | Complex | One command |

## 🎓 Technologies Used

- **Convex**: Real-time serverless backend
- **OpenAI Assistants**: Natural language processing
- **React**: Frontend framework
- **Vite**: Build tool
- **TypeScript**: Type safety
- **Canvas API**: Robot visualization

## 📝 Notes

- The Flask server (`server.py`) is kept for reference
- All original functionality is preserved
- Debug logging can be reduced in production
- Environment variables are required for deployment

## 🙏 Credits

Built for Omi device integration with voice-controlled robotics.

## 📄 License

ISC

---

**Ready to run?** See `SETUP_GUIDE.md` for step-by-step instructions!

**Questions?** Check the Convex dashboard logs first - they're very detailed!

**Having fun?** Try saying complex commands like "robot, move forward 5 units then turn right"!

