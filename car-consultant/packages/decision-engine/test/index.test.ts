import { describe, expect, it } from "vitest";
import {
  calculatePriceStats,
  computeUsedRiskScore,
  evaluateDealerQuote,
  getDealVerdict,
} from "../src/index";

const baseListing = {
  id: "1",
  source: "dummy",
  url: "http://example.com",
  title: "Test Car",
  city: "Delhi",
  priceInr: 500000,
  model: "Hatch",
  variant: "V",
  year: 2019,
  km: 40000,
  ownerCount: 1,
  sellerType: "dealer" as const,
  postedAt: new Date().toISOString(),
};

describe("pricing stats", () => {
  it("calculates median and IQR", () => {
    const stats = calculatePriceStats([400000, 450000, 500000, 550000, 600000]);
    expect(stats.median).toBe(500000);
    expect(stats.iqr).toBe(150000);
  });

  it("returns verdict", () => {
    const stats = calculatePriceStats([480000, 500000, 520000]);
    expect(getDealVerdict(baseListing, stats)).toBe("fair");
  });
});

describe("risk scoring", () => {
  it("scores risk factors", () => {
    const stats = calculatePriceStats([450000, 500000, 550000]);
    const score = computeUsedRiskScore(baseListing, stats);
    expect(score.total).toBeGreaterThan(0);
    expect(score.breakdown.age).toBeGreaterThan(0);
  });
});

describe("dealer quote evaluation", () => {
  it("flags add-ons", () => {
    const result = evaluateDealerQuote({
      variantId: "v1",
      city: "Mumbai",
      basePriceInr: 800000,
      handlingFeeInr: 8000,
      insuranceInr: 60000,
      accessoriesInr: 10000,
    });
    expect(result.verdict).toBe("needs-review");
    expect(result.messages.length).toBeGreaterThan(0);
  });
});
