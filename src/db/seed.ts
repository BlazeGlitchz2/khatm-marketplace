import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { priceHistory, products, users, workshops } from "@/db/schema";
import { PRODUCTS, WORKSHOPS } from "@/data/catalog";

async function seed() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL is not set. Aborting staging seed.");
    process.exit(1);
  }

  console.log(
    `Seeding ${WORKSHOPS.length} workshops and ${PRODUCTS.length} SKUs...`,
  );

  const workshopIdBySlug = new Map<string, string>();

  for (const w of WORKSHOPS) {
    const authUserId = `seed-artisan-${w.slug}`;
    const [existingUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.authUserId, authUserId))
      .limit(1);

    let ownerUserId = existingUser?.id;
    if (!ownerUserId) {
      const [insertedUser] = await db
        .insert(users)
        .values({
          authUserId,
          role: "artisan",
          fullName: w.masterArtisanEn,
          preferredLocale: "ar",
        })
        .returning({ id: users.id });
      ownerUserId = insertedUser!.id;
    }

    const [existingWorkshop] = await db
      .select({ id: workshops.id })
      .from(workshops)
      .where(eq(workshops.slug, w.slug))
      .limit(1);

    const foundedMatch = w.sinceLabelEn.match(/\d{4}/);
    const foundedYear = foundedMatch ? Number(foundedMatch[0]) : 2012;

    if (existingWorkshop) {
      await db
        .update(workshops)
        .set({
          nameAr: w.nameAr,
          nameEn: w.nameEn,
          governorateCode: w.governorateCode,
          craftSchoolAr: w.craftSchoolAr,
          craftSchoolEn: w.craftSchoolEn,
          foundedYear,
          isVerifiedSeal: w.isVerifiedSeal,
          commissionRateBps: Math.round(w.commissionRate * 10000),
          kycStatus: "approved",
        })
        .where(eq(workshops.id, existingWorkshop.id));
      workshopIdBySlug.set(w.slug, existingWorkshop.id);
    } else {
      const [insertedWorkshop] = await db
        .insert(workshops)
        .values({
          ownerUserId,
          slug: w.slug,
          nameAr: w.nameAr,
          nameEn: w.nameEn,
          governorateCode: w.governorateCode,
          craftSchoolAr: w.craftSchoolAr,
          craftSchoolEn: w.craftSchoolEn,
          foundedYear,
          isVerifiedSeal: w.isVerifiedSeal,
          commissionRateBps: Math.round(w.commissionRate * 10000),
          kycStatus: "approved",
          payoutRail: "wallet",
        })
        .returning({ id: workshops.id });
      workshopIdBySlug.set(w.slug, insertedWorkshop!.id);
    }
  }

  for (const p of PRODUCTS) {
    const workshopId = workshopIdBySlug.get(p.workshopSlug);
    if (!workshopId) {
      throw new Error(`Missing workshopId for ${p.workshopSlug}`);
    }

    const [existingProduct] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, p.slug))
      .limit(1);

    if (existingProduct) {
      await db
        .update(products)
        .set({
          workshopId,
          sku: p.sku,
          categorySlug: p.categorySlug,
          titleAr: p.titleAr,
          titleEn: p.titleEn,
          descriptionAr: p.shortDescAr,
          descriptionEn: p.shortDescEn,
          sellerNetPiasters: p.pricing.sellerNetPiasters,
          commissionPiasters: p.pricing.commissionPiasters,
          bufferPiasters: p.pricing.bufferPiasters,
          frontPricePiasters: p.pricing.frontPricePiasters,
          isBespoke: p.isBespoke,
          leadTimeDays: p.leadTimeDays,
          fragilityTier: p.fragilityTier,
          dimensionsCm: p.dimensionsCm,
          status: "published",
        })
        .where(eq(products.id, existingProduct.id));
    } else {
      const [insertedProduct] = await db
        .insert(products)
        .values({
          workshopId,
          slug: p.slug,
          sku: p.sku,
          categorySlug: p.categorySlug,
          titleAr: p.titleAr,
          titleEn: p.titleEn,
          descriptionAr: p.shortDescAr,
          descriptionEn: p.shortDescEn,
          sellerNetPiasters: p.pricing.sellerNetPiasters,
          commissionPiasters: p.pricing.commissionPiasters,
          bufferPiasters: p.pricing.bufferPiasters,
          frontPricePiasters: p.pricing.frontPricePiasters,
          isBespoke: p.isBespoke,
          leadTimeDays: p.leadTimeDays,
          fragilityTier: p.fragilityTier,
          dimensionsCm: p.dimensionsCm,
          status: "published",
        })
        .returning({ id: products.id });

      await db.insert(priceHistory).values({
        productId: insertedProduct!.id,
        frontPricePiasters: p.pricing.frontPricePiasters,
      });
    }
  }

  console.log("Staging seed complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
