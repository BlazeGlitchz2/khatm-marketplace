import { describe, expect, it } from "vitest";
import {
  DEPARTMENTS,
  PRODUCTS,
  WORKSHOPS,
  normalizeDepartmentSlug,
} from "@/data/catalog";
import { buildHomepageRails } from "@/lib/homepage-rails";
import { computeAllInProtectedPrice } from "@/lib/pricing";

describe("KHATM v2.2 Multi-Seller Marketplace Catalog & Rails", () => {
  it("seeds 48 SKUs across 12 verified workshops with >=3 distinct craft images per workshop", () => {
    expect(WORKSHOPS).toHaveLength(12);
    expect(PRODUCTS).toHaveLength(48);
    expect(DEPARTMENTS).toHaveLength(6);

    const deptCounts: Record<string, number> = {};
    for (const p of PRODUCTS) {
      deptCounts[p.categorySlug] = (deptCounts[p.categorySlug] ?? 0) + 1;
    }

    expect(deptCounts).toEqual({
      "ceramics-pottery": 10,
      "textiles-kilims": 10,
      "brass-copper": 8,
      "leather-goods": 8,
      "glass-wood": 6,
      "jewelry-tally": 6,
    });

    for (const w of WORKSHOPS) {
      const owned = PRODUCTS.filter((p) => p.workshopSlug === w.slug);
      expect(owned.length).toBeGreaterThanOrEqual(3);
      expect(new Set(owned.map((p) => p.heroImage)).size).toBeGreaterThanOrEqual(
        3,
      );
      expect(w.isVerifiedSeal).toBe(true);
    }
  });

  it("covers all 4 EGP front-price bands deterministically", () => {
    const under500 = PRODUCTS.filter((p) => p.pricing.frontPriceEgp < 500);
    const mid = PRODUCTS.filter(
      (p) => p.pricing.frontPriceEgp >= 500 && p.pricing.frontPriceEgp <= 1499,
    );
    const high = PRODUCTS.filter(
      (p) => p.pricing.frontPriceEgp >= 1500 && p.pricing.frontPriceEgp <= 3000,
    );
    const bespokeOver3k = PRODUCTS.filter(
      (p) => p.isBespoke && p.pricing.frontPriceEgp > 3000,
    );

    expect(under500.length).toBeGreaterThanOrEqual(12);
    expect(mid.length).toBeGreaterThanOrEqual(18);
    expect(high.length).toBeGreaterThanOrEqual(12);
    expect(bespokeOver3k.length).toBeGreaterThanOrEqual(6);

    for (const p of PRODUCTS) {
      expect(p.pricing.frontPriceEgp).toBe(
        computeAllInProtectedPrice(p.sellerNetEgp, p.commissionRate)
          .frontPriceEgp,
      );
      expect(p.reviewCount).toBe(0);
      expect(p.ratingAvg).toBeNull();
    }
  });

  it("deduplicates both product IDs and hero images across homepage rails", () => {
    const rails = buildHomepageRails(PRODUCTS, WORKSHOPS);

    expect(rails.newArrivals).toHaveLength(10);
    expect(rails.under500).toHaveLength(5);
    expect(rails.readyToShip).toHaveLength(5);

    for (const p of rails.under500) {
      expect(p.pricing.frontPriceEgp).toBeLessThan(500);
    }
    for (const p of rails.readyToShip) {
      expect(p.isBespoke).toBe(false);
      expect(p.leadTimeDays).toBeLessThanOrEqual(2);
    }

    const allRailProducts = [
      ...rails.newArrivals,
      ...rails.under500,
      ...rails.readyToShip,
    ];
    expect(new Set(allRailProducts.map((p) => p.id)).size).toBe(20);
    expect(new Set(allRailProducts.map((p) => p.heroImage)).size).toBe(20);

    expect(rails.workshopStorefronts).toHaveLength(12);
    for (const sf of rails.workshopStorefronts) {
      expect(sf.previewProducts).toHaveLength(3);
      expect(new Set(sf.previewProducts.map((p) => p.heroImage)).size).toBe(3);
      expect(sf.productCount).toBeGreaterThanOrEqual(3);
    }
  });

  it("normalizes legacy department slugs cleanly", () => {
    expect(normalizeDepartmentSlug("khayamiya-textiles")).toBe(
      "textiles-kilims",
    );
    expect(normalizeDepartmentSlug("kilim-rugs")).toBe("textiles-kilims");
    expect(normalizeDepartmentSlug("handblown-glass")).toBe("glass-wood");
    expect(normalizeDepartmentSlug("jewelry")).toBe("jewelry-tally");
    expect(normalizeDepartmentSlug("ceramics-pottery")).toBe(
      "ceramics-pottery",
    );
  });
});
