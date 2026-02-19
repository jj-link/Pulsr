# Chatbot — v1 Plan

**Purpose:** Floating chat widget that lets authenticated users ask an AI about Pulsr setup and troubleshooting.

**Authentication:** Firebase Anonymous Auth (auto-signin, no login page required)

**Session Storage:** Messages stored in local React state only — lost on page refresh. Firestore persistence planned for v2.

---

## How It Works

```
User types message → Cloud Function → OpenAI API → response displayed in chat
```

1. App loads → User auto-signed in anonymously via Firebase Auth
2. User clicks floating chat button (bottom-right corner)
3. Chat panel opens, user types a question
4. Message sent to Firebase Cloud Function with auth token
5. Cloud Function:
   - Verifies Firebase Auth
   - Loads knowledge base from `knowledge/*.md` files
   - Builds system prompt with setup guide + relevant troubleshooting
   - Calls OpenAI GPT-4o-mini API
6. AI response returned and displayed in chat panel
7. Conversation continues in session state (no persistence for v1)

---

## Architecture

```mermaid
flowchart LR
    subgraph Frontend["Frontend (React)"]
        UI[ChatWidget] -->|user message| Hook[useChat hook]
        Hook -->|POST with auth| CF[Cloud Function]
        Hook -->|update state| UI
    end

    subgraph Backend["Backend (Firebase)"]
        CF -->|verify auth| Auth[Firebase Auth]
        CF -->|load context| KB[Knowledge Loader]
        KB -->|parse| MD[knowledge/*.md]
        CF -->|prompt + context| AI[OpenAI API]
        AI -->|response| CF
    end
```

---

## Frontend (Web)

### Components

**ChatWidget** — floating button + expandable chat panel
- Collapsed state: Circular button with chat icon, fixed bottom-right
- Expanded state: 400x600px chat panel overlay
- Features: Message list, input field, loading state, error handling

**ChatMessage** — individual message bubble component
- User messages (right-aligned, distinct color)
- AI messages (left-aligned, markdown rendering)
- Timestamps (optional for v1)

### Hooks

**useChat** — manages chat session state
- `messages: Message[]` — array of chat messages
- `isLoading: boolean` — request in progress
- `error: string | null` — error message
- `sendMessage(text: string)` — send message to Cloud Function
- `clearChat()` — reset conversation

**useAnonymousAuth** — auto-sign in users anonymously
- Runs on app mount
- Ensures `auth.currentUser` always exists
- No UI, completely transparent to user

### Repositories

**IChatRepository** — interface for chat API calls
- `sendMessage(message: string, history: Message[]): Promise<string>`

**CloudFunctionChatRepository** — production implementation
- Calls Firebase Cloud Function via HTTPS callable
- Includes auth token automatically

**MockChatRepository** — for testing/development
- Returns canned responses
- No network calls

### File Structure

```
features/chatbot/
├── components/
│   ├── ChatWidget.tsx
│   └── ChatMessage.tsx
├── hooks/
│   ├── useChat.ts
│   └── useAnonymousAuth.ts
├── repositories/
│   ├── IChatRepository.ts
│   ├── CloudFunctionChatRepository.ts
│   └── MockChatRepository.ts
├── types/
│   └── index.ts
└── __tests__/
    ├── useChat.test.ts
    └── ChatWidget.test.tsx
```

---

## Backend (Cloud Function)

### chat Function (`functions/src/chat.js`)

**Input:** `{ message: string, history: Message[] }`
**Output:** `{ response: string }`

**Flow:**
1. Verify Firebase Auth token (reject if not authenticated)
2. Load knowledge base from `knowledge/*.md` files (cached on cold start)
3. Parse setup guide (`AP_ONBOARDING_SETUP.md`)
4. Build system prompt:
   ```
   You are Pulsr Support, an AI assistant helping users set up and troubleshoot 
   their Pulsr universal remote device.
   
   ## Setup Guide
   [Full setup guide content]
   
   ## Knowledge Base
   [Relevant troubleshooting articles]
   
   ## Response Guidelines
   - Be concise and actionable
   - Reference specific steps when relevant
   - Format commands and code clearly
   - If unsure, suggest contacting support
   ```
5. Call OpenAI GPT-4o-mini API
6. Return response to frontend

### Knowledge Loader (`functions/src/knowledgeLoader.js`)

**Responsibilities:**
- Read all `.md` files from `knowledge/` directory
- Parse frontmatter (`title`, `category`, `tags`)
- Convert to structured format for LLM context
- Cache in memory (reloads on function redeploy)

**Knowledge Format:**
```markdown
---
title: WiFi SSID Special Characters
category: troubleshooting
tags: ["wifi", "ssid", "escape"]
---

## Problem
Special characters in SSID cause errors.

## Solution
Escape with backslash: `\'`
```

### File Structure

```
functions/
├── src/
│   ├── index.js          # Export chat function
│   ├── chat.js           # Main handler
│   └── knowledgeLoader.js # Knowledge base parser
├── knowledge/            # Symlinked from root knowledge/
│   └── *.md
└── .env                  # OPENAI_API_KEY (not committed)
```

---

## AI Configuration

**Model:** OpenAI GPT-4o-mini
**Cost:** ~$0.15/1M input tokens, $0.60/1M output tokens
**Max Tokens:** 500 (to keep costs low)
**Temperature:** 0.3 (consistent, helpful responses)

**API Key Storage:**
- Production: `firebase functions:config:set openai.key="sk-..."`
- Development: `functions/.env` file (not committed)

---

## Integration Points

### AppLayout Integration

ChatWidget added to `AppLayout.tsx`:
- Fixed position bottom-right corner
- Only renders when `auth.currentUser` exists
- Available on all routes (Remote, Learn, Designer)

### Auth Integration

AnonymousAuthProvider added to App.tsx:
- Wraps entire app
- Auto-signs in users on mount
- Provides `isAuthenticated` state

---

## Session Storage (v1)

**Current Implementation:**
- Messages stored in `useChat` hook state only
- Lost on page refresh
- Lost when navigating between routes (unless state lifted)

**v2 Planned Enhancement:**
- Persist to Firestore `chatSessions` collection
- Already defined in `firestore.rules`
- Load previous sessions on login
- Include session persistence checkbox in plan.md/progress.md

---

## What's in v1

- ✅ Floating chat widget with expand/collapse
- ✅ Anonymous Firebase Auth (auto-signin)
- ✅ Cloud Function with OpenAI integration
- ✅ Knowledge base loading from markdown files
- ✅ Setup guide referenced in prompts
- ✅ Session-based conversation (local state)
- ✅ Error handling and loading states
- ✅ Unit tests for hooks and components

## What's NOT in v1 (Future Enhancements)

- ❌ **Session Persistence** — Store chat history in Firestore (planned for v2)
- ❌ **Multiple AI Providers** — Only OpenAI for now
- ❌ **Streaming Responses** — Full response returned at once
- ❌ **File Attachments** — Text only
- ❌ **Rate Limiting** — Add per-user limits if needed
- ❌ **RAG Search** — Simple keyword matching for relevant articles (can add proper embeddings later)
- ❌ **Export Chat** — Save conversation to file

---

## Testing Strategy

### Unit Tests

**useChat.test.ts:**
- Initializes with empty messages
- Adds user message on send
- Shows loading state during request
- Adds AI response on success
- Handles errors gracefully
- Works with MockChatRepository

**ChatWidget.test.tsx:**
- Renders collapsed button initially
- Expands on click
- Shows message input
- Displays messages correctly
- Shows loading indicator

### E2E Tests (Playwright)

**chat.spec.ts:**
1. Load app → verify chat button visible
2. Click chat button → verify panel opens
3. Type message → click send
4. Verify AI response appears
5. Close panel → verify button visible again

---

## Environment Setup

### Prerequisites

1. **OpenAI Account:**
   - Sign up at https://platform.openai.com/
   - Add payment method
   - Create API key at https://platform.openai.com/api-keys

2. **Firebase CLI:**
   - Already installed for this project
   - Logged in with `firebase login`

### Configuration

**Development:**
```bash
cd functions
echo "OPENAI_API_KEY=sk-your-key-here" > .env
```

**Production:**
```bash
firebase functions:config:set openai.key="sk-your-key-here"
```

### Testing Locally

```bash
# Terminal 1: Start emulators
npm run emulators

# Terminal 2: Start web dev server
npm run dev:web

# Open http://localhost:5173
# Chat widget should appear bottom-right
```

---

## Cost Estimation

**Assumptions:**
- Average message: 50 tokens input, 150 tokens output
- Average conversation: 10 messages
- 100 conversations/day

**Daily Cost:**
- Input: 100 × 10 × 50 = 50,000 tokens = $0.0075
- Output: 100 × 10 × 150 = 150,000 tokens = $0.09
- **Total: ~$0.10/day or $3/month**

Very affordable for MVP!

---

## Success Criteria

- [ ] Chat widget visible on all pages
- [ ] User can send message and receive AI response within 5 seconds
- [ ] AI references setup guide correctly
- [ ] AI references knowledge base articles correctly
- [ ] Anonymous auth works transparently
- [ ] Errors handled gracefully (retry option)
- [ ] All tests passing

---

## Related Documentation

- [System Architecture](../../../ARCHITECTURE.md)
- [Firebase Setup](../../../FIREBASE_EMULATORS.md)
- [Setup Guide](../../../esp32/AP_ONBOARDING_SETUP.md)
- [Knowledge Base](../../../knowledge/)
