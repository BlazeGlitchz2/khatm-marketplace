export interface EgyptHubGeo {
  lat: number;
  lon: number;
  shortAr: string;
  shortEn: string;
  labelSide: "start" | "end";
  hubImage: string;
}

export const EGYPT_MAP_BOUNDS = {
  lonMin: 24.4,
  lonMax: 37.2,
  latMin: 21.6,
  latMax: 32.3,
} as const;

export const EGYPT_SATELLITE_IMAGE = "/images/atlas/egypt-satellite.webp";

function mercatorY(lat: number): number {
  const rad = (lat * Math.PI) / 180;
  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
}

export function projectEgyptWebMercator(
  lat: number,
  lon: number,
): { xPct: number; yPct: number } {
  const xMin = (EGYPT_MAP_BOUNDS.lonMin + 180) / 360;
  const xMax = (EGYPT_MAP_BOUNDS.lonMax + 180) / 360;
  const yMin = mercatorY(EGYPT_MAP_BOUNDS.latMax);
  const yMax = mercatorY(EGYPT_MAP_BOUNDS.latMin);

  const x = (lon + 180) / 360;
  const y = mercatorY(lat);

  return {
    xPct: ((x - xMin) / (xMax - xMin)) * 100,
    yPct: ((y - yMin) / (yMax - yMin)) * 100,
  };
}

export const EGYPT_HUB_GEO: Record<string, EgyptHubGeo> = {
  "old-cairo": {
    lat: 30.032,
    lon: 31.258,
    shortAr: "القاهرة والفسطاط",
    shortEn: "Old Cairo",
    labelSide: "end",
    hubImage: "/images/atlas/hub-old-cairo.webp",
  },
  "tunis-fayoum": {
    lat: 29.4036,
    lon: 30.4892,
    shortAr: "تونس، الفيوم",
    shortEn: "Tunis, Fayoum",
    labelSide: "start",
    hubImage: "/images/atlas/hub-tunis-fayoum.webp",
  },
  assiut: {
    lat: 27.1809,
    lon: 31.1837,
    shortAr: "أسيوط",
    shortEn: "Assiut",
    labelSide: "start",
    hubImage: "/images/atlas/hub-assiut.webp",
  },
  "akhmim-sohag": {
    lat: 26.5642,
    lon: 31.745,
    shortAr: "أخميم، سوهاج",
    shortEn: "Akhmim",
    labelSide: "end",
    hubImage: "/images/atlas/hub-akhmim-sohag.webp",
  },
  luxor: {
    lat: 25.7069,
    lon: 32.6177,
    shortAr: "الأقصر",
    shortEn: "Luxor",
    labelSide: "end",
    hubImage: "/images/atlas/hub-luxor.webp",
  },
  "nubia-aswan": {
    lat: 24.0889,
    lon: 32.8998,
    shortAr: "النوبة، أسوان",
    shortEn: "Aswan",
    labelSide: "start",
    hubImage: "/images/atlas/hub-nubia-aswan.webp",
  },
};
