import { prisma } from "./index";
import { createHash } from "crypto";

const hashId = (source: string, url: string) =>
  createHash("sha256").update(`${source}:${url}`).digest("hex");

const seed = async () => {
  const usedListings = [
    {
      source: "dummy",
      url: "file://fixtures/used-car-1.html",
      title: "2018 Maruti Swift VXi",
      city: "Delhi",
      priceInr: 450000,
      model: "Swift",
      variant: "VXi",
      year: 2018,
      km: 38000,
      ownerCount: 1,
      sellerType: "dealer",
      postedAt: new Date("2024-02-12T10:00:00Z"),
    },
    {
      source: "dummy",
      url: "file://fixtures/used-car-2.html",
      title: "2019 Hyundai i20 Sportz",
      city: "Mumbai",
      priceInr: 520000,
      model: "i20",
      variant: "Sportz",
      year: 2019,
      km: 42000,
      ownerCount: 1,
      sellerType: "individual",
      postedAt: new Date("2024-02-18T10:00:00Z"),
    },
  ];

  for (const listing of usedListings) {
    const id = hashId(listing.source, listing.url);
    await prisma.usedListing.upsert({
      where: { id },
      update: {
        priceInr: listing.priceInr,
      },
      create: {
        id,
        ...listing,
      },
    });
    await prisma.usedPriceHistory.create({
      data: {
        listingId: id,
        observedAt: new Date(),
        priceInr: listing.priceInr,
      },
    });
  }

  const variants = [
    {
      id: "variant-delhi-swift",
      oem: "Maruti",
      model: "Swift",
      variant: "ZXi",
      city: "Delhi",
      exShowroomInr: 790000,
      transmission: "Manual",
      fuel: "Petrol",
    },
    {
      id: "variant-mumbai-nexon",
      oem: "Tata",
      model: "Nexon",
      variant: "XZ+",
      city: "Mumbai",
      exShowroomInr: 1050000,
      transmission: "Manual",
      fuel: "Petrol",
    },
  ];

  for (const variant of variants) {
    await prisma.newVariant.upsert({
      where: { id: variant.id },
      update: variant,
      create: variant,
    });
  }
};

seed()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
