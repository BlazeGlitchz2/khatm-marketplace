import { describe, expect, it } from "vitest";
import { CRAFT_REGIONS } from "@/data/catalog";
import { EGYPT_HUB_GEO, projectEgyptWebMercator } from "@/lib/egypt-atlas";

function hubCoords(id: string) {
  const geo = EGYPT_HUB_GEO[id];
  if (!geo) {
    throw new Error(`Missing geo coordinates for craft region: ${id}`);
  }
  return projectEgyptWebMercator(geo.lat, geo.lon);
}

describe("Egypt Satellite Atlas Web Mercator projection", () => {
  it("maps every craft region inside safe satellite bounds (5%..95%)", () => {
    for (const region of CRAFT_REGIONS) {
      const { xPct, yPct } = hubCoords(region.id);
      expect(xPct).toBeGreaterThan(5);
      expect(xPct).toBeLessThan(95);
      expect(yPct).toBeGreaterThan(5);
      expect(yPct).toBeLessThan(95);
    }
  });

  it("preserves strict North-to-South and West-to-East geography along the Nile", () => {
    const cairo = hubCoords("old-cairo");
    const fayoum = hubCoords("tunis-fayoum");
    const assiut = hubCoords("assiut");
    const akhmim = hubCoords("akhmim-sohag");
    const luxor = hubCoords("luxor");
    const aswan = hubCoords("nubia-aswan");

    expect(cairo.yPct).toBeLessThan(fayoum.yPct);
    expect(fayoum.yPct).toBeLessThan(assiut.yPct);
    expect(assiut.yPct).toBeLessThan(akhmim.yPct);
    expect(akhmim.yPct).toBeLessThan(luxor.yPct);
    expect(luxor.yPct).toBeLessThan(aswan.yPct);

    expect(fayoum.xPct).toBeLessThan(cairo.xPct);
    expect(cairo.xPct).toBeLessThan(luxor.xPct);
  });
});
