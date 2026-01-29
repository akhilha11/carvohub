# Car Buying Consultant (India)

A fully open-source, vendor-neutral monorepo for an India-focused **Car Buying Consultant** system with two AI agents:

- **New Car Consultant**
- **Used Car Consultant**

This project runs completely offline for scraping, database, and business logic. Optional LLM inference can be routed to any local or OpenAI-compatible endpoint through a strict adapter layer.

## Architecture Overview

```
car-consultant/
  apps/
    api/               # Fastify API exposing internal tools + agent endpoint
    scraper/           # Playwright scraper with plugin interface + offline fixtures
  packages/
    db/                # Prisma schema + seed
    decision-engine/   # Deterministic pricing + risk logic (unit-tested)
    agents/            # Orchestration for new/used consultants
    llm-adapter/       # Vendor-neutral LLM interface
    shared/            # Shared types
```

### Why this is vendor-neutral
- **No proprietary SDKs** or closed APIs are used.
- LLM access is abstracted behind `packages/llm-adapter`, supporting:
  - **Ollama** (local REST)
  - **Any OpenAI-compatible REST endpoint** (including local LLM servers)
- The rest of the system only calls `generate(messages, options)` and never depends on a specific provider.

## Open-source compliance note
All runtime dependencies are open source, and the system can be executed entirely offline except for optional LLM inference.

## Quick Start

### 1) Install dependencies
```bash
pnpm install
```

### 2) Start Postgres + migrate + seed
```bash
pnpm db:up
```

### 3) Run the API
```bash
pnpm dev
```

### 4) Run the dummy scraper (offline)
```bash
pnpm scraper
```

### 5) Run unit tests
```bash
pnpm test
```

## LLM Backends (Swap via env vars)

### Ollama (local)
```bash
export LLM_PROVIDER=ollama
export LLM_BASE_URL=http://localhost:11434
export LLM_MODEL=your-model-name
```

### OpenAI-compatible endpoint (local or self-hosted)
```bash
export LLM_PROVIDER=openai-compatible
export LLM_BASE_URL=http://localhost:8000
export LLM_MODEL=your-model-name
export LLM_API_KEY=optional
```

> The rest of the system remains unchanged; only the adapter uses these variables.

## API Endpoints (examples)

### Health
```bash
curl http://localhost:3000/health
```

### Used listings search
```bash
curl "http://localhost:3000/used/search?city=Delhi&model=Swift"
```

### Used comps
```bash
curl "http://localhost:3000/used/comps?model=Swift&city=Delhi"
```

### Used evaluation
```bash
curl -X POST http://localhost:3000/used/evaluate \
  -H 'Content-Type: application/json' \
  -d '{"listingId":"<listing-id>"}'
```

### New variants
```bash
curl "http://localhost:3000/new/variants?city=Mumbai"
```

### New quote evaluation
```bash
curl -X POST http://localhost:3000/new/quote/evaluate \
  -H 'Content-Type: application/json' \
  -d '{"variantId":"variant-mumbai-nexon","city":"Mumbai","basePriceInr":1050000,"handlingFeeInr":8000,"insuranceInr":60000,"accessoriesInr":12000}'
```

### Agent respond
```bash
curl -X POST http://localhost:3000/agent/respond \
  -H 'Content-Type: application/json' \
  -d '{"sessionId":"demo","message":"I want a used Swift in Delhi","listingId":"<listing-id>"}'
```

## Adding a new scraper
1. Create a new module in `apps/scraper/src/plugins/` implementing the `ScraperPlugin` interface.
2. Register the plugin in `apps/scraper/src/index.ts`.
3. Use Playwright to fetch and normalize listings to the `UsedListing` type.
4. Keep scraping polite: rate limits, retries, and failure isolation are already included in the runner.

## Offline fixtures
The dummy scraper reads HTML fixtures from `apps/scraper/fixtures/` so the pipeline works without network access.
