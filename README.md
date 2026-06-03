# 🦪 Pearl — AI Scam Protection for Older Adults

Pearl is a gentle AI companion that protects older adults from scams without making them feel surveilled or patronised. Family members can monitor alerts and summaries from a separate dashboard.

## What Pearl does

- 💬 **Warm daily companion chat** — Pearl chats naturally, quietly listening for scam patterns
- 🔍 **Message/email checker** — paste anything suspicious and Pearl analyses it instantly
- 🚨 **Family alerts** — high-risk detections notify family members automatically
- 📊 **Weekly summaries** — family gets a digest of activity and any flags raised

## Tech stack

- **Frontend**: React + Tailwind (Base44 app builder)
- **Backend functions**: Deno (TypeScript) — deployed on Base44
- **AI**: Groq API — `llama-3.3-70b-versatile` (free tier, fast)
- **Database**: Base44 entities (Postgres-backed)

## Entities (data models)

| Entity | Purpose |
|--------|---------|
| `User` | Senior, family member, or admin |
| `FamilyLink` | Links a family member to a senior, with alert preferences |
| `MessageCheck` | Record of every message/email analysed by Pearl |
| `ChatMessage` | Full chat history with Pearl (with risk flags) |
| `Alert` | Risk alerts generated for family to review |
| `WeeklySummary` | Weekly digest sent to family |

## Backend functions

### `pearlAnalyze`
Analyses a message/email/text for scam patterns.

**Request:**
```json
{
  "content": "the text to analyse",
  "message_type": "email | text_message | online_relationship | phone_call | other",
  "senior_user_id": "optional — saves result to DB"
}
```

**Response:**
```json
{
  "verdict": "safe | caution | danger",
  "risk_score": 98,
  "summary": "Pearl notices this might be...",
  "flagged_signals": ["money request", "gift cards", "urgency"],
  "advice": "Do not send any money and block this person."
}
```

### `pearlChat`
Handles one turn of Pearl's companion chat, with quiet scam detection.

**Request:**
```json
{
  "messages": [{"role": "user", "content": "..."}, {"role": "pearl", "content": "..."}],
  "senior_user_id": "optional",
  "senior_name": "Margaret",
  "session_id": "uuid"
}
```

**Response:**
```json
{
  "reply": "Oh how lovely! Have you had a chance to video call them yet?",
  "risk_flag": "medium"
}
```

## Scam patterns Pearl detects

- Romance scams (strangers professing love, never able to video call)
- Payment requests (gift cards, crypto, wire transfers)
- Tech support scams (remote access requests)
- Investment / too-good-to-be-true offers
- Phishing (suspicious links, credential requests)
- Impersonation (government, bank, police)
- Distress/grandparent scams

## Groq setup

1. Sign up at [console.groq.com](https://console.groq.com) (free, no credit card)
2. Create an API key
3. Add as `GROQ_API_KEY` environment variable

## Running locally

```bash
npm install
npm run dev
```

## Deployment

Deployed via Base44. Backend functions auto-deploy on push.

---

*Pearl is named after the pearl — something beautiful that grows around a grain of irritation. She turns the anxiety of online safety into something warm and human.*
