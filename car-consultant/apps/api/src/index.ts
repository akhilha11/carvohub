import Fastify from "fastify";
import { z } from "zod";
import { prisma, upsertSession, getSession } from "@car-consultant/db";
import { calculatePriceStats, computeUsedRiskScore, evaluateDealerQuote, getDealVerdict } from "@car-consultant/decision-engine";
import { createLlmAdapterFromEnv } from "@car-consultant/llm-adapter";
import { respondWithAgent } from "@car-consultant/agents";

const server = Fastify({ logger: true });

server.get("/health", async () => ({ status: "ok" }));

server.get("/used/search", async (request) => {
  const schema = z.object({
    city: z.string().optional(),
    model: z.string().optional(),
  });
  const { city, model } = schema.parse(request.query);
  return prisma.usedListing.findMany({
    where: {
      ...(city ? { city } : {}),
      ...(model ? { model } : {}),
    },
  });
});

server.get("/used/comps", async (request) => {
  const schema = z.object({
    model: z.string(),
    city: z.string().optional(),
  });
  const { model, city } = schema.parse(request.query);
  const listings = await prisma.usedListing.findMany({
    where: {
      model,
      ...(city ? { city } : {}),
    },
  });
  const stats = calculatePriceStats(listings.map((listing) => listing.priceInr));
  return { listings, stats };
});

server.post("/used/evaluate", async (request) => {
  const schema = z.object({
    listingId: z.string(),
  });
  const { listingId } = schema.parse(request.body);
  const listing = await prisma.usedListing.findUnique({ where: { id: listingId } });
  if (!listing) {
    return { error: "Listing not found" };
  }
  const comps = await prisma.usedListing.findMany({ where: { model: listing.model } });
  const stats = calculatePriceStats(comps.map((item) => item.priceInr));
  return {
    listing,
    verdict: getDealVerdict(listing, stats),
    risk: computeUsedRiskScore(listing, stats),
    stats,
  };
});

server.get("/new/variants", async (request) => {
  const schema = z.object({
    city: z.string().optional(),
    model: z.string().optional(),
  });
  const { city, model } = schema.parse(request.query);
  return prisma.newVariant.findMany({
    where: {
      ...(city ? { city } : {}),
      ...(model ? { model } : {}),
    },
  });
});

server.post("/new/quote/parse", async (request) => {
  const schema = z.object({
    variantId: z.string(),
    city: z.string(),
    basePriceInr: z.number(),
    handlingFeeInr: z.number().optional(),
    insuranceInr: z.number().optional(),
    accessoriesInr: z.number().optional(),
    warrantyInr: z.number().optional(),
    servicePackInr: z.number().optional(),
    notes: z.string().optional(),
  });
  const quote = schema.parse(request.body);
  return quote;
});

server.post("/new/quote/evaluate", async (request) => {
  const schema = z.object({
    variantId: z.string(),
    city: z.string(),
    basePriceInr: z.number(),
    handlingFeeInr: z.number().optional(),
    insuranceInr: z.number().optional(),
    accessoriesInr: z.number().optional(),
    warrantyInr: z.number().optional(),
    servicePackInr: z.number().optional(),
    notes: z.string().optional(),
  });
  const quote = schema.parse(request.body);
  return evaluateDealerQuote(quote);
});

server.post("/agent/respond", async (request) => {
  const schema = z.object({
    sessionId: z.string(),
    message: z.string(),
    agentHint: z.enum(["new", "used"]).optional(),
    listingId: z.string().optional(),
    quote: z
      .object({
        variantId: z.string(),
        city: z.string(),
        basePriceInr: z.number(),
        handlingFeeInr: z.number().optional(),
        insuranceInr: z.number().optional(),
        accessoriesInr: z.number().optional(),
        warrantyInr: z.number().optional(),
        servicePackInr: z.number().optional(),
        notes: z.string().optional(),
      })
      .optional(),
  });
  const payload = schema.parse(request.body);
  const listing = payload.listingId
    ? await prisma.usedListing.findUnique({ where: { id: payload.listingId } })
    : null;
  const listings = listing
    ? await prisma.usedListing.findMany({ where: { model: listing.model } })
    : undefined;

  const adapter = process.env.LLM_MODEL ? createLlmAdapterFromEnv() : undefined;

  const result = await respondWithAgent(
    {
      sessionId: payload.sessionId,
      message: payload.message,
      agentHint: payload.agentHint,
      listings: listings?.map((item) => ({
        ...item,
        sellerType: item.sellerType === "dealer" ? "dealer" : "individual",
        postedAt: item.postedAt.toISOString(),
      })),
      quote: payload.quote,
    },
    {
      loadSession: async (sessionId) => {
        const session = await getSession(sessionId);
        return session
          ? {
              id: session.id,
              lastAgent: session.lastAgent as "new" | "used" | null,
              slots: session.slots as Record<string, string | number | null>,
            }
          : null;
      },
      saveSession: async (sessionId, agent, slots) => {
        await upsertSession(sessionId, agent, slots);
      },
    },
    adapter
  );

  return result;
});

const start = async () => {
  try {
    await server.listen({ port: Number(process.env.PORT) || 3000, host: "0.0.0.0" });
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
};

start();
