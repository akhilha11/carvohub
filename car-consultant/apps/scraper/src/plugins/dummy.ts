import { chromium } from "playwright";
import { createHash } from "crypto";
import path from "path";
import fs from "fs";
import type { UsedListing } from "@car-consultant/shared";

const fixturePath = (name: string) => path.resolve(__dirname, "../../fixtures", name);

const hashId = (source: string, url: string) =>
  createHash("sha256").update(`${source}:${url}`).digest("hex");

export const dummyScraper = {
  name: "dummy",
  supports: (source: string) => source === "dummy",
  scrape: async (): Promise<UsedListing[]> => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      const fixtures = ["used-car-1.html", "used-car-2.html"];
      const listings: UsedListing[] = [];

      for (const fixture of fixtures) {
        const filePath = fixturePath(fixture);
        const html = fs.readFileSync(filePath, "utf-8");
        await page.setContent(html, { waitUntil: "domcontentloaded" });

        const data = await page.evaluate(() => {
          const getText = (selector: string) =>
            document.querySelector(selector)?.textContent?.trim() ?? "";
          return {
            title: getText("[data-title]"),
            price: getText("[data-price]"),
            city: getText("[data-city]"),
            model: getText("[data-model]"),
            variant: getText("[data-variant]"),
            year: getText("[data-year]"),
            km: getText("[data-km]"),
            ownerCount: getText("[data-owners]"),
            sellerType: getText("[data-seller]"),
            postedAt: getText("[data-posted]"),
          };
        });

        const url = `file://${filePath}`;
        listings.push({
          id: hashId("dummy", url),
          source: "dummy",
          url,
          title: data.title,
          city: data.city,
          priceInr: Number(data.price),
          model: data.model,
          variant: data.variant || null,
          year: Number(data.year),
          km: Number(data.km),
          ownerCount: Number(data.ownerCount),
          sellerType: data.sellerType === "dealer" ? "dealer" : "individual",
          postedAt: data.postedAt,
        });
      }

      return listings;
    } finally {
      await browser.close();
    }
  },
};
