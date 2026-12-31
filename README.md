# BriefReady

BriefReady turns messy client project requests into a structured, ready-to-use project brief using the Gemini API. Paste a raw client message and get back clearly categorized requirements, ambiguities, missing details, follow-up questions, and an editable brief.

**Live Demo:** https://briefready-murex-pi.vercel.app

## Features

- **Structured Brief Generation:** Extracts `confirmed` requirements, `unclear` items, `missing` details (budget, timeline, scope), client `questions`, and a clean editable `brief`.
- **Hardened Review API (`POST /api/review`):**
  - Safe JSON parsing and server-side input validation (empty checks + 4,000-character limit)
  - Response field normalization so the UI handles missing or unexpected AI output safely
  - Clean error logging without exposing API keys or raw client text
- **Configurable Gemini Model:** Defaults to `gemini-3.5-flash-lite` with an optional `GEMINI_MODEL` environment variable override.

## Tech Stack

- **Framework:** Next.js (App Router) & TypeScript
- **AI SDK:** `@google/genai` (`gemini-3.5-flash-lite`)
- **Deployment:** Vercel

## Getting Started

1. **Clone the repository**
   ```bash
   git clone [https://github.com/EkshitaSaiVanka/briefready.git](https://github.com/EkshitaSaiVanka/briefready.git)
   cd briefready

## Authors

- **Ekshita Sai Vanka** (`@EkshitaSaiVanka`) — Project integration, deployment, and frontend sync
- **Mrudula** (`@mrudula43-gif`) — Backend API hardening (`app/api/review/route.ts`) 
- **Vaishnavi** (`@Vaishnavi050907`) — Frontend and application development
- **Thanuja** (`@thanuja-nimmagadda123`) — Documentation (`README.md`)