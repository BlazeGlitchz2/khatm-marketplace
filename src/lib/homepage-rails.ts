import type { CraftProduct, WorkshopProfile } from "@/data/catalog";

export interface WorkshopStorefront {
  workshop: WorkshopProfile;
  productCount: number;
  previewProducts: CraftProduct[];
}

export interface HomepageRails {
  newArrivals: CraftProduct[];
  under500: CraftProduct[];
  readyToShip: CraftProduct[];
  workshopStorefronts: WorkshopStorefront[];
  priceBandCounts: {
    under500: number;
    mid: number;
    high: number;
    over3000: number;
  };
  departmentCounts: Record<string, number>;
}

function pickDiverseSlice(
  candidates: CraftProduct[],
  count: number,
  usedIds: Set<string>,
  usedImages: Set<string>,
): CraftProduct[] {
  const picked: CraftProduct[] = [];
  const usedWorkshops = new Set<string>();
  const usedDepartments = new Set<string>();

  // Pass 1: unique product ID, unique hero image, distinct workshop & department
  for (const item of candidates) {
    if (picked.length >= count) break;
    if (usedIds.has(item.id) || usedImages.has(item.heroImage)) continue;
    if (usedWorkshops.has(item.workshopSlug)) continue;
    if (usedDepartments.has(item.categorySlug)) continue;
    picked.push(item);
    usedIds.add(item.id);
    usedImages.add(item.heroImage);
    usedWorkshops.add(item.workshopSlug);
    usedDepartments.add(item.categorySlug);
  }

  // Pass 2: unique product ID, unique hero image, distinct workshop
  for (const item of candidates) {
    if (picked.length >= count) break;
    if (usedIds.has(item.id) || usedImages.has(item.heroImage)) continue;
    if (usedWorkshops.has(item.workshopSlug)) continue;
    picked.push(item);
    usedIds.add(item.id);
    usedImages.add(item.heroImage);
    usedWorkshops.add(item.workshopSlug);
  }

  // Pass 3: unique product ID, unique hero image (even if workshop repeats across 10-item rail)
  for (const item of candidates) {
    if (picked.length >= count) break;
    if (usedIds.has(item.id) || usedImages.has(item.heroImage)) continue;
    picked.push(item);
    usedIds.add(item.id);
    usedImages.add(item.heroImage);
  }

  // Pass 4: fallback on unique product ID only if unique images exhausted
  for (const item of candidates) {
    if (picked.length >= count) break;
    if (usedIds.has(item.id)) continue;
    picked.push(item);
    usedIds.add(item.id);
  }

  return picked;
}

function pickDistinctImagePreviews(works: CraftProduct[]): CraftProduct[] {
  const previews: CraftProduct[] = [];
  const seen = new Set<string>();
  for (const w of works) {
    if (previews.length >= 3) break;
    if (seen.has(w.heroImage)) continue;
    previews.push(w);
    seen.add(w.heroImage);
  }
  for (const w of works) {
    if (previews.length >= 3) break;
    if (previews.some((p) => p.id === w.id)) continue;
    previews.push(w);
  }
  return previews;
}

/**
 * Builds deduplicated homepage product rails (unique IDs + unique photos)
 * and 3-thumbnail workshop storefronts with distinct images.
 */
export function buildHomepageRails(
  products: CraftProduct[],
  workshops: WorkshopProfile[],
): HomepageRails {
  const usedIds = new Set<string>();
  const usedImages = new Set<string>();

  const newestSorted = [...products].sort(
    (a, b) => b.createdOrder - a.createdOrder,
  );
  const newArrivals = pickDiverseSlice(newestSorted, 10, usedIds, usedImages);

  const under500Candidates = newestSorted.filter(
    (p) => p.pricing.frontPriceEgp < 500,
  );
  const under500 = pickDiverseSlice(under500Candidates, 5, usedIds, usedImages);

  const readyCandidates = newestSorted.filter(
    (p) => !p.isBespoke && p.leadTimeDays <= 2,
  );
  const readyToShip = pickDiverseSlice(readyCandidates, 5, usedIds, usedImages);

  const workshopStorefronts: WorkshopStorefront[] = workshops.map(
    (workshop) => {
      const works = products.filter((p) => p.workshopSlug === workshop.slug);
      return {
        workshop,
        productCount: works.length,
        previewProducts: pickDistinctImagePreviews(works),
      };
    },
  );

  const departmentCounts: Record<string, number> = {};
  for (const p of products) {
    departmentCounts[p.categorySlug] =
      (departmentCounts[p.categorySlug] ?? 0) + 1;
  }

  const priceBandCounts = {
    under500: products.filter((p) => p.pricing.frontPriceEgp < 500).length,
    mid: products.filter(
      (p) => p.pricing.frontPriceEgp >= 500 && p.pricing.frontPriceEgp <= 1499,
    ).length,
    high: products.filter(
      (p) => p.pricing.frontPriceEgp >= 1500 && p.pricing.frontPriceEgp <= 3000,
    ).length,
    over3000: products.filter((p) => p.pricing.frontPriceEgp > 3000).length,
  };

  return {
    newArrivals,
    under500,
    readyToShip,
    workshopStorefronts,
    priceBandCounts,
    departmentCounts,
  };
}
