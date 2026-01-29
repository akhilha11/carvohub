import type { LlmAdapter } from "@car-consultant/llm-adapter";
import type { SessionState, UsedListing, DealerQuote } from "@car-consultant/shared";
import { calculatePriceStats, computeUsedRiskScore, evaluateDealerQuote, getDealVerdict } from "@car-consultant/decision-engine";

export type AgentType = "new" | "used";

export type AgentRequest = {
  sessionId: string;
  message: string;
  agentHint?: AgentType;
  listings?: UsedListing[];
  quote?: DealerQuote;
};

export type AgentTools = {
  loadSession: (sessionId: string) => Promise<SessionState | null>;
  saveSession: (sessionId: string, agent: AgentType, slots: Record<string, string | number | null>) => Promise<void>;
};

const detectAgent = (message: string, hint?: AgentType, lastAgent?: AgentType | null): AgentType => {
  if (hint) return hint;
  const lower = message.toLowerCase();
  if (lower.includes("used") || lower.includes("second hand") || lower.includes("pre owned")) {
    return "used";
  }
  if (lower.includes("new") || lower.includes("showroom") || lower.includes("variant")) {
    return "new";
  }
  return lastAgent ?? "used";
};

const buildUsedResponse = (listings: UsedListing[] | undefined) => {
  if (!listings || listings.length === 0) {
    return {
      decision: "Need more data",
      reasoning: "No comparable listings available for evaluation.",
      risks: ["Insufficient market comps"],
      nextActions: ["Provide the listing URL or details"],
      negotiationScript: "Please share more listing details so I can benchmark pricing.",
    };
  }
  const prices = listings.map((listing) => listing.priceInr);
  const stats = calculatePriceStats(prices);
  const verdict = getDealVerdict(listings[0], stats);
  const risk = computeUsedRiskScore(listings[0], stats);

  return {
    decision: verdict === "cheap" ? "Consider" : verdict === "fair" ? "Proceed with checks" : "Negotiate hard",
    reasoning: `Verdict based on median comps at ₹${Math.round(stats.median)}.`,
    risks: [`Risk score: ${risk.total.toFixed(1)}`],
    nextActions: ["Inspect service records", "Verify ownership history"],
    negotiationScript: "I appreciate the car, but based on market comps I'd like a better price."
  };
};

const buildNewResponse = (quote: DealerQuote | undefined) => {
  if (!quote) {
    return {
      decision: "Need quote breakdown",
      reasoning: "Provide the dealer quote to evaluate add-ons.",
      risks: ["Missing quote details"],
      nextActions: ["Share the full on-road quote"],
      negotiationScript: "Please share the itemized quote so I can review it for you.",
    };
  }
  const evaluation = evaluateDealerQuote(quote);
  return {
    decision: evaluation.verdict === "clean" ? "Acceptable" : "Review add-ons",
    reasoning: evaluation.messages.join(" ") || "Quote looks clean.",
    risks: evaluation.messages,
    nextActions: ["Request itemized breakdown", "Compare insurance externally"],
    negotiationScript: "Let's remove optional add-ons and align with market insurance rates.",
  };
};

export const respondWithAgent = async (
  request: AgentRequest,
  tools: AgentTools,
  adapter?: LlmAdapter
) => {
  const session = await tools.loadSession(request.sessionId);
  const agent = detectAgent(request.message, request.agentHint, session?.lastAgent as AgentType | null);
  const baseResponse = agent === "used" ? buildUsedResponse(request.listings) : buildNewResponse(request.quote);

  const responseText = adapter
    ? await adapter.generate([
        { role: "system", content: `${agent.toUpperCase()} CAR consultant.` },
        { role: "user", content: request.message },
        { role: "assistant", content: JSON.stringify(baseResponse) },
      ])
    : JSON.stringify(baseResponse, null, 2);

  await tools.saveSession(request.sessionId, agent, {
    lastMessage: request.message,
  });

  return {
    agent,
    response: {
      Decision: baseResponse.decision,
      Reasoning: baseResponse.reasoning,
      "Risks / Flags": baseResponse.risks,
      "Next Actions": baseResponse.nextActions,
      "Negotiation Script": baseResponse.negotiationScript,
      Draft: responseText,
    },
  };
};
