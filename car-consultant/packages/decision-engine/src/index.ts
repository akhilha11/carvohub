import type { DealerQuote, UsedListing } from "@car-consultant/shared";

export type PriceStats = {
  median: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
};

export type DealVerdict = "cheap" | "fair" | "overpriced";

export type UsedRiskScore = {
  total: number;
  breakdown: Record<string, number>;
};

export const calculatePriceStats = (prices: number[]): PriceStats => {
  if (prices.length === 0) {
    return { median: 0, iqr: 0, lowerFence: 0, upperFence: 0 };
  }
  const sorted = [...prices].sort((a, b) => a - b);
  const percentile = (p: number) => {
    const idx = (sorted.length - 1) * p;
    const lower = Math.floor(idx);
    const upper = Math.ceil(idx);
    if (lower === upper) return sorted[lower];
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (idx - lower);
  };
  const q1 = percentile(0.25);
  const q3 = percentile(0.75);
  const median = percentile(0.5);
  const iqr = q3 - q1;
  return {
    median,
    iqr,
    lowerFence: q1 - 1.5 * iqr,
    upperFence: q3 + 1.5 * iqr,
  };
};

export const getDealVerdict = (listing: UsedListing, stats: PriceStats): DealVerdict => {
  if (stats.median === 0) return "fair";
  if (listing.priceInr < stats.median * 0.92) return "cheap";
  if (listing.priceInr > stats.median * 1.08) return "overpriced";
  return "fair";
};

export const computeUsedRiskScore = (listing: UsedListing, stats: PriceStats): UsedRiskScore => {
  const age = new Date().getFullYear() - listing.year;
  const priceDeviation = stats.median === 0 ? 0 : (listing.priceInr - stats.median) / stats.median;

  const breakdown: Record<string, number> = {
    age: Math.min(age * 2, 20),
    km: Math.min(listing.km / 5000, 20),
    ownerCount: listing.ownerCount * 5,
    sellerType: listing.sellerType === "dealer" ? 5 : 2,
    priceDeviation: Math.max(priceDeviation * 20, 0),
  };

  const total = Object.values(breakdown).reduce((sum, score) => sum + score, 0);
  return { total, breakdown };
};

export type QuoteFlags = {
  hasHandlingFee: boolean;
  hasInsuranceMarkup: boolean;
  hasAccessoryBundle: boolean;
  hasWarranty: boolean;
  hasServicePack: boolean;
  verdict: "clean" | "needs-review";
  messages: string[];
};

export const evaluateDealerQuote = (quote: DealerQuote): QuoteFlags => {
  const messages: string[] = [];
  const hasHandlingFee = (quote.handlingFeeInr ?? 0) > 0;
  const hasInsuranceMarkup = (quote.insuranceInr ?? 0) > quote.basePriceInr * 0.05;
  const hasAccessoryBundle = (quote.accessoriesInr ?? 0) > 0;
  const hasWarranty = (quote.warrantyInr ?? 0) > 0;
  const hasServicePack = (quote.servicePackInr ?? 0) > 0;

  if (hasHandlingFee) {
    messages.push("Handling/logistics charge detected; verify if optional.");
  }
  if (hasInsuranceMarkup) {
    messages.push("Insurance premium appears high; compare with external quotes.");
  }
  if (hasAccessoryBundle) {
    messages.push("Accessory bundle added; confirm if optional.");
  }
  if (hasWarranty) {
    messages.push("Extended warranty included; validate coverage vs cost.");
  }
  if (hasServicePack) {
    messages.push("Service pack included; confirm schedule and value.");
  }

  return {
    hasHandlingFee,
    hasInsuranceMarkup,
    hasAccessoryBundle,
    hasWarranty,
    hasServicePack,
    verdict: messages.length > 0 ? "needs-review" : "clean",
    messages,
  };
};
