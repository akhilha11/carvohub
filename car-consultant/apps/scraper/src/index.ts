import { dummyScraper } from "./plugins/dummy";
import type { UsedListing } from "@car-consultant/shared";

export type ScraperPlugin = {
  name: string;
  supports: (source: string) => boolean;
  scrape: () => Promise<UsedListing[]>;
};

const plugins: ScraperPlugin[] = [dummyScraper];

const rateLimit = async (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const withRetries = async <T>(fn: () => Promise<T>, retries = 2): Promise<T> => {
  let attempt = 0;
  while (attempt <= retries) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === retries) throw error;
      await rateLimit(500 * (attempt + 1));
      attempt += 1;
    }
  }
  throw new Error("Retries exhausted");
};

const run = async () => {
  const source = process.env.SCRAPER_SOURCE ?? "dummy";
  const plugin = plugins.find((entry) => entry.supports(source));
  if (!plugin) {
    throw new Error(`No scraper plugin found for ${source}`);
  }

  await rateLimit(300);
  const listings = await withRetries(() => plugin.scrape());
  console.log(JSON.stringify({ source: plugin.name, count: listings.length, listings }, null, 2));
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
