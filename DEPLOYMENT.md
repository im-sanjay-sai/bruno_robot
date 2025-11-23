# Deployment Guide

This guide will help you deploy your Omi Robot Control system to Convex.

## Prerequisites

1. OpenAI API Key (get from https://platform.openai.com/api-keys)
2. Convex account (sign up at https://convex.dev)
3. Node.js installed

## Step 1: Initialize Convex

Run this command in the project directory:

```bash
npx convex dev
```

This will:
- Create a new Convex project (or link to existing)
- Generate the `_generated` folder with types
- Start the development server
- Give you a deployment URL

## Step 2: Set Environment Variables

### In Convex Dashboard

1. Go to https://dashboard.convex.dev
2. Select your project
3. Go to Settings → Environment Variables
4. Add these variables:
   - `OPENAI_API_KEY`: Your OpenAI API key (sk-...)
   - `ASSISTANT_ID`: (Optional) If you want to reuse an assistant

### In Local .env.local

Create a `.env.local` file (copy from `.env.local.example`):

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
VITE_CONVEX_URL=https://your-deployment-url.convex.cloud   # React + Convex client
CONVEX_SITE_URL=https://your-deployment-url.convex.site    # HTTP/webhook endpoints
ENABLE_OPENAI=false                                        # Set true when ready for OpenAI
```

Replace `your-deployment-url` with the URL from `npx convex dev`.

## Step 3: Create OpenAI Assistant (Optional)

You can let the system auto-create an assistant, OR create one manually:

### Manual Creation (Recommended for Production)

1. Go to https://platform.openai.com/assistants
2. Create new assistant with:
   - Model: gpt-4-turbo-preview
   - Instructions: Copy from `convex/openai.ts` ASSISTANT_INSTRUCTIONS
   - Add function: `execute_robot_command` (copy from openai.ts)
3. Copy the Assistant ID (asst_...)
4. Add to Convex environment variables as `ASSISTANT_ID`

### Auto-Creation

If you don't set `ASSISTANT_ID`, the system will create one automatically on first use.

## Step 4: Start Development

In separate terminals:

### Terminal 1: Convex Dev Server
```bash
npm run convex:dev
```

### Terminal 2: React Dev Server
```bash
npm run dev
```

Visit http://localhost:5173 to see the UI.

## Step 5: Update Omi Webhook

### Local Testing with ngrok

1. In Terminal 3, expose your Convex deployment:
```bash
ngrok http https://your-deployment-url.convex.site
```

2. In your Omi app, set webhook to:
```
https://your-ngrok-url.ngrok.io/receiveOmiWebhook
```

### Production (Convex Direct)

Once deployed to production, use the Convex URL directly:
```
https://your-deployment-url.convex.site/receiveOmiWebhook
```

Update this in your Omi app settings.

## Step 6: Deploy to Production

When ready for production:

```bash
npm run convex:deploy
```

This deploys your Convex functions. For the frontend:

### Option A: Vercel
```bash
npm install -g vercel
vercel
```

### Option B: Netlify
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

### Option C: Convex Hosting
Convex can also host static sites. Check docs at https://docs.convex.dev

## Troubleshooting

### "OPENAI_API_KEY not set"
- Make sure you added it in Convex dashboard
- Environment variables may take a minute to sync
- Try redeploying: `npx convex deploy`

### "Assistant not found"
- Check the ASSISTANT_ID in environment variables
- Or remove it to let the system auto-create

### Webhook not receiving data
- Check Convex logs in dashboard: https://dashboard.convex.dev
- Verify webhook URL in Omi app
- Test with curl:
```bash
curl -X POST https://your-deployment.convex.site/receiveOmiWebhook \
  -H "Content-Type: application/json" \
  -d '{"session_id":"test","segments":[{"text":"robot move forward","speaker":"SPEAKER_0","speaker_id":0}]}'
```

### UI not connecting
- Check `.env.local` has correct `VITE_CONVEX_URL` (cloud) and `CONVEX_SITE_URL` (site)
- Make sure you ran `npm run convex:dev` first
- Restart the React dev server

### Want to re-enable OpenAI?
- Set `ENABLE_OPENAI=true` in your Convex environment variables (dashboard or `npx convex env set`)
- Webhook requests will start calling the Assistants API again

## Testing the Complete Flow

1. **Start all services**:
   - `npm run convex:dev` (Terminal 1)
   - `npm run dev` (Terminal 2)

2. **Open UI**: http://localhost:5173

3. **Test manual commands**: Click the control buttons

4. **Test voice commands**: 
   - Set up Omi webhook to Convex URL
   - Say "robot move forward" into Omi device
   - Watch the UI update in real-time!

## Monitoring

- **Convex Logs**: https://dashboard.convex.dev → Your Project → Logs
- **Function Calls**: See all mutations, queries, and actions
- **Data Browser**: View your database tables
- **Real-time updates**: Watch data change live in the UI

## Next Steps

Once everything works:

1. Remove excessive debug logging from `convex/http.ts`
2. Add error handling for production
3. Consider rate limiting for the webhook
4. Add authentication if needed
5. Monitor OpenAI API usage and costs
6. When robot hardware is ready, replace simulated commands in `convex/commands.ts` with real API calls

Enjoy your voice-controlled robot! 🤖🎉
