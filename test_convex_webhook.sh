#!/bin/bash

ENV_FILE=".env.local"

extract_env_var() {
  local key=$1
  if [ -f "$ENV_FILE" ]; then
    local line
    line=$(grep -E "^${key}=" "$ENV_FILE" | tail -n 1)
    if [ -n "$line" ]; then
      echo "${line#*=}"
    fi
  fi
}

CLIENT_URL=$(extract_env_var "VITE_CONVEX_URL")
HTTP_URL=$(extract_env_var "CONVEX_SITE_URL")

if [ -z "$HTTP_URL" ] && [ -n "$CLIENT_URL" ]; then
  if [[ "$CLIENT_URL" == *".convex.cloud"* ]]; then
    HTTP_URL="${CLIENT_URL/.convex.cloud/.convex.site}"
  else
    HTTP_URL="$CLIENT_URL"
  fi
fi

if [ -z "$HTTP_URL" ]; then
  echo "❌ Could not find CONVEX_SITE_URL in ${ENV_FILE}."
  echo "   Add CONVEX_SITE_URL=https://your-slug.convex.site to test HTTP actions."
  exit 1
fi

echo "=========================================="
echo "🌐 CONVEX WEBHOOK TESTER"
echo "=========================================="
echo ""
echo "📍 Client URL (.cloud): ${CLIENT_URL:-not set}"
echo "📍 HTTP/Webhook URL (.site): $HTTP_URL"
echo "📍 Webhook URL: ${HTTP_URL}/receiveOmiWebhook"
echo "📍 Test URL: ${HTTP_URL}/test"
echo ""
echo "=========================================="
echo "🧪 Testing endpoints..."
echo "=========================================="
echo ""

# Test the test endpoint
echo "1️⃣ Testing /test endpoint:"
curl -s "${HTTP_URL}/test" | jq . || curl -s "${HTTP_URL}/test"
echo ""
echo ""

# Test the webhook
echo "2️⃣ Sending test webhook (robot forward):"
curl -X POST "${HTTP_URL}/receiveOmiWebhook" \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test_bash",
    "segments": [{
      "text": "robot move forward",
      "speaker": "SPEAKER_0",
      "speaker_id": 0,
      "id": "test-segment-1"
    }]
  }' | jq . || curl -X POST "${HTTP_URL}/receiveOmiWebhook" \
  -H "Content-Type: application/json" \
  -d '{"session_id": "test_bash", "segments": [{"text": "robot move forward", "speaker": "SPEAKER_0", "speaker_id": 0}]}'

echo ""
echo ""
echo "=========================================="
echo "✅ Tests complete!"
echo "Check your Convex terminal for webhook logs"
echo "=========================================="
