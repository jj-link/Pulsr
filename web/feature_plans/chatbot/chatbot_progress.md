# Chatbot — v1 Progress

**Last Updated:** 2026-02-17  
**Status:** In Progress  
**Branch:** `feature/ai-chatbot-support`

---

## Checklist

### Phase 1: Planning & Setup

- [x] Create feature branch from `feature/ap-onboarding`
- [x] Update `chatbot_plan.md` with comprehensive v1 architecture
- [x] Create `chatbot_progress.md` (this file)
- [ ] Set up OpenAI API key (pending user)
- [ ] Configure Cloud Function environment

### Phase 2: Frontend - Core Infrastructure

- [ ] Create chatbot directory structure
- [ ] Implement `AnonymousAuthProvider` for auto sign-in
- [ ] Create type definitions (`Message`, `ChatSession`)
- [ ] Create `IChatRepository` interface
- [ ] Implement `MockChatRepository` for testing
- [ ] Implement `CloudFunctionChatRepository` for production

### Phase 3: Frontend - UI Components

- [ ] Create `ChatMessage` component
- [ ] Create `ChatWidget` component
  - [ ] Collapsed state (floating button)
  - [ ] Expanded state (chat panel)
  - [ ] Message list rendering
  - [ ] Input field with send button
  - [ ] Loading indicator
  - [ ] Error display
- [ ] Add CSS/styling for chat components

### Phase 4: Frontend - State Management

- [ ] Implement `useChat` hook
  - [ ] Message state management
  - [ ] Send message function
  - [ ] Loading state
  - [ ] Error handling
  - [ ] Clear chat function
- [ ] Implement `useAnonymousAuth` hook
  - [ ] Auto sign-in on mount
  - [ ] Auth state tracking

### Phase 5: Backend - Cloud Function

- [ ] Update `functions/package.json`
  - [ ] Add `openai` dependency
  - [ ] Update scripts if needed
- [ ] Create `knowledgeLoader.js`
  - [ ] Parse markdown frontmatter
  - [ ] Convert to LLM-friendly format
  - [ ] Cache in memory
- [ ] Create `chat.js` Cloud Function
  - [ ] Firebase Auth verification
  - [ ] System prompt builder
  - [ ] OpenAI API integration
  - [ ] Error handling
- [ ] Update `functions/src/index.js` to export chat function
- [ ] Create `.env.example` for local development

### Phase 6: Integration

- [ ] Add `AnonymousAuthProvider` to App.tsx
- [ ] Add `ChatWidget` to AppLayout.tsx
- [ ] Ensure chat only shows when authenticated
- [ ] Test end-to-end flow

### Phase 7: Knowledge Base

- [ ] Verify existing knowledge files are AI-friendly
- [ ] Create `_template.md` for future articles
- [ ] Create `knowledge/README.md` with guidelines
- [ ] Test knowledge loading in Cloud Function

### Phase 8: Testing

- [ ] Write `useChat.test.ts` unit tests
- [ ] Write `ChatWidget.test.tsx` component tests
- [ ] Write Playwright E2E tests
- [ ] Test error scenarios
- [ ] Test loading states

### Phase 9: Documentation & Polish

- [ ] Update main README.md with chatbot info
- [ ] Add setup instructions to FIREBASE_EMULATORS.md
- [ ] Verify all imports work correctly
- [ ] Run full test suite
- [ ] Code review and cleanup

---

## Current Blockers

**None** — Ready to proceed with implementation

---

## Next Steps

1. Create frontend directory structure
2. Implement AnonymousAuthProvider
3. Create type definitions and interfaces
4. Build CloudFunctionChatRepository
5. Create useChat hook
6. Build ChatWidget UI
7. Set up Cloud Function backend
8. Integrate everything

---

## Implementation Notes

### Design Decisions Made

- **Auth:** Firebase Anonymous Auth (auto-signin, transparent to user)
- **AI Provider:** OpenAI GPT-4o-mini (cost-effective, reliable)
- **Session Storage:** Local React state only (v1), Firestore planned for v2
- **Knowledge Base:** Markdown files with frontmatter, parsed by Cloud Function
- **UI:** Floating widget, bottom-right corner, expand/collapse

### Technical Details

- **Max Tokens:** 500 (to control costs)
- **Temperature:** 0.3 (consistent responses)
- **Cost Estimate:** ~$0.10/day for 100 conversations
- **Files Modified:**
  - `web/src/App.tsx` — Add AnonymousAuthProvider
  - `web/src/features/core/navigation/AppLayout.tsx` — Add ChatWidget
  - `functions/src/index.js` — Export chat function
  - `functions/package.json` — Add openai dependency

### v2 Feature Ideas (Not in v1)

Based on user feedback, consider adding:
- [ ] **Session Persistence** — Store chat history in Firestore (`chatSessions` collection already defined in rules)
- [ ] **Streaming Responses** — Show AI response word-by-word
- [ ] **Knowledge Search** — Better RAG with embeddings
- [ ] **File Attachments** — Upload screenshots of errors
- [ ] **Feedback Buttons** — Thumbs up/down on AI responses
- [ ] **Suggested Questions** — Pre-built prompts for common issues

---

## Testing Checklist

Before marking v1 complete:

- [ ] Chat widget appears on all pages
- [ ] Clicking button opens chat panel
- [ ] Can type and send message
- [ ] AI responds within 5 seconds
- [ ] Response references setup guide correctly
- [ ] Response references knowledge base correctly
- [ ] Error handling works (shows retry button)
- [ ] Loading state shows while waiting
- [ ] Anonymous auth works transparently
- [ ] All unit tests passing
- [ ] All E2E tests passing
- [ ] No console errors

---

## Deployment Checklist

When ready to deploy:

- [ ] Set OpenAI API key in production
- [ ] Deploy Cloud Functions: `firebase deploy --only functions`
- [ ] Verify function logs: `firebase functions:log`
- [ ] Test in production environment
- [ ] Monitor costs for first week
- [ ] Set up billing alerts in OpenAI dashboard

---

## Notes for Future Maintainers

### Adding New Knowledge Articles

1. Create new `.md` file in `knowledge/` directory
2. Use `_template.md` as starting point
3. Include frontmatter with title, category, tags
4. Follow Problem/Solution/Verification format
5. Redeploy Cloud Function to pick up new files

### Switching AI Providers

Current implementation uses OpenAI. To switch:
1. Update `chat.js` to use different SDK
2. Update system prompt format if needed
3. Update cost estimates
4. Update `.env.example`

### Adding Session Persistence (v2)

Firestore schema already defined in rules. To implement:
1. Update `useChat` hook to load/save from Firestore
2. Add `chatRepository.loadSession()` and `saveSession()` methods
3. Update UI with session list/history
4. Update progress.md to mark v2 features complete
