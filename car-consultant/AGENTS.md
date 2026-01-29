# Agent Instructions

## Core Rules
- Every tool, framework, and dependency must be open source.
- Avoid vendor lock-in: use adapter patterns for external services.
- Decision-engine logic must be deterministic and fully test-covered.
- All car-specific pricing and policies must be India-focused.
- Never fabricate prices or factual data in agent responses.

## Workflow Expectations
- Keep scraping offline-capable with local fixtures and polite crawling.
- Prefer Fastify for APIs and Prisma for database access.
- Maintain clear, documented interfaces between agents, tools, and adapters.
