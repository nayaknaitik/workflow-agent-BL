# AI Customer Care Automation (Prototype)

Basic prototype of an AI-driven customer care automation system.

## Tech

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Next.js Route Handlers (`/app/api/*`)
- Groq API (LLM classification)
- JSON-backed in-memory store (`data/queries.json`)
- Recharts dashboard

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local`:

```bash
cp .env.example .env.local
```

3. Set your Groq key in `.env.local`:

```bash
GROQ_API_KEY=...
```

## Run

Start the dev server:

```bash
npm run dev
```

Open:

- `/` → submit a customer query
- `/dashboard` → totals, charts, recent queries (auto-refresh every 5s)

## API

### `POST /api/analyze`

Body:

```json
{ "query": "Where is my order?" }
```

Response:

```json
{ "category": "Order Tracking", "confidence": 0.92 }
```

### `GET /api/stats`

Response:

```json
{
  "total": 12,
  "distribution": { "...": 0 },
  "percentages": { "...": 0 },
  "recent": []
}
```

## Notes

- Stored queries are kept in memory and persisted to `data/queries.json` for convenience.
- If the Groq API fails (or `GROQ_API_KEY` is missing), the classifier falls back to `"General Question"`.

