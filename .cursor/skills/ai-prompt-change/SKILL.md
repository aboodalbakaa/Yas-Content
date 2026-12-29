---
name: ai-prompt-change
description: Steps for ai prompt change in the YAS Influencer app.
---
# Ai Prompt Change
1. Edit `src/lib/ai/prompts.ts` or `platforms.ts`.
2. Keep `contentSchema` stable.
3. Update `fallback.ts` so the template still validates.
4. Run `tests/unit/ai-fallback.test.ts` with no API key.
