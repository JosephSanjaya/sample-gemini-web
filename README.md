# FinAnalyst AI

AI-powered financial document analysis tool built with Gemini 2.5 Flash.

## Quick Start

```bash
# 1. Copy env file and add your Gemini API key
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key_here

# 2. Install dependencies
npm install

# 3. Run dev (two terminals)
npm run dev:server   # Express backend on :3001
npm run dev:client   # Vite frontend on :5173
```

Then open **http://localhost:5173**

## Architecture

```
Browser  →  Vite (dev) / static (prod)
              ↓ /api/...
           Express backend (port 3001)
              ↓
           Gemini 2.5 Flash (via @google/genai)
```

- API key stays server-side only — never in the browser bundle
- Streaming SSE for real-time token output
- Exponential backoff with jitter for rate limit resilience
- File uploads stored in `./uploads/` (swap for S3/GCS in production)

## Project Structure

```
src/
  client/          # Vite frontend (TypeScript, no framework)
    lib/           # upload, analysis, markdown, toast, steps
    styles/        # CSS design tokens + component styles
    main.ts        # App orchestration
    index.html     # Entry point
  server/          # Express backend
    routes/        # /api/upload, /api/analyze/stream
    gemini.ts      # Singleton client + system prompt + retry
    index.ts       # Server entry
  shared/
    types.ts       # Shared TypeScript interfaces
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘ Enter` | Submit analysis |
| `⌘ N` | New analysis session |
| `Esc` | Close mobile sidebar |
