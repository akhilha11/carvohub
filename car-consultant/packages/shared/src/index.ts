export type UsedListing = {
  id: string;
  source: string;
  url: string;
  title: string;
  city: string;
  priceInr: number;
  model: string;
  variant?: string | null;
  year: number;
  km: number;
  ownerCount: number;
  sellerType: "dealer" | "individual";
  postedAt: string;
};

export type UsedPriceHistory = {
  listingId: string;
  observedAt: string;
  priceInr: number;
};

export type NewVariant = {
  id: string;
  oem: string;
  model: string;
  variant: string;
  city: string;
  exShowroomInr: number;
  transmission: string;
  fuel: string;
};

export type DealerQuote = {
  variantId: string;
  city: string;
  basePriceInr: number;
  handlingFeeInr?: number;
  insuranceInr?: number;
  accessoriesInr?: number;
  warrantyInr?: number;
  servicePackInr?: number;
  notes?: string;
};

export type SessionState = {
  id: string;
  lastAgent: "new" | "used" | null;
  slots: Record<string, string | number | null>;
};

export type LlmMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};
