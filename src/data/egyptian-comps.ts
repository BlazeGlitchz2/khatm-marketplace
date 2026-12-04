export interface CraftBenchmark {
  id: string;
  categorySlug: string;
  schoolAr: string;
  schoolEn: string;
  minNetEgp: number;
  medianNetEgp: number;
  maxNetEgp: number;
  keywordsAr: string[];
  keywordsEn: string[];
}

export const EGYPTIAN_MARKET_COMPS: CraftBenchmark[] = [
  {
    id: "khayamiya-cushion-cover",
    categorySlug: "khayamiya",
    schoolAr: "خيامية القاهرة",
    schoolEn: "Cairo Khayamiya",
    minNetEgp: 250,
    medianNetEgp: 550,
    maxNetEgp: 1000,
    keywordsAr: ["خيامية", "خيامية القاهرة", "كيس مخدة", "غطاء كيس مخدة", "تطريز", "شارع الخيامية"],
    keywordsEn: ["khayamiya", "cushion cover", "pillow cover", "applique", "tentmakers", "cairo"],
  },
  {
    id: "kilim-cushion",
    categorySlug: "kilim-cushion",
    schoolAr: "كليم يدوي",
    schoolEn: "Handwoven Kilim",
    minNetEgp: 575,
    medianNetEgp: 950,
    maxNetEgp: 1550,
    keywordsAr: ["كليم", "كليم يدوي", "كيس مخدة كليم", "غطاء كيس مخدة", "نسيج يدوي"],
    keywordsEn: ["kilim", "kilim cushion", "cushion cover", "handwoven", "flatweave"],
  },
  {
    id: "kilim-rug",
    categorySlug: "kilim-rug",
    schoolAr: "كليم يدوي",
    schoolEn: "Handwoven Kilim",
    minNetEgp: 1250,
    medianNetEgp: 6500,
    maxNetEgp: 34650,
    keywordsAr: ["كليم", "سجادة كليم", "سجادة", "كليم يدوي", "نسيج يدوي"],
    keywordsEn: ["kilim", "kilim rug", "rug", "carpet", "handwoven", "flatweave"],
  },
  {
    id: "tunis-stoneware-vessel",
    categorySlug: "stoneware",
    schoolAr: "فخار تونس",
    schoolEn: "Tunis Village Stoneware",
    minNetEgp: 420,
    medianNetEgp: 850,
    maxNetEgp: 1650,
    keywordsAr: ["فخار", "خزف", "تونس", "قرية تونس", "إناء", "مزهرية", "طين"],
    keywordsEn: ["stoneware", "tunis", "tunis village", "pottery", "vessel", "vase", "ceramic"],
  },
  {
    id: "fustat-terracotta-bowl",
    categorySlug: "terracotta",
    schoolAr: "فخار الفسطاط",
    schoolEn: "Fustat Terracotta",
    minNetEgp: 220,
    medianNetEgp: 420,
    maxNetEgp: 780,
    keywordsAr: ["فخار", "طفلة", "الفسطاط", "فخار الفسطاط", "طبق", "سلطانية", "طين محروق"],
    keywordsEn: ["terracotta", "fustat", "clay", "bowl", "pottery", "earthenware"],
  },
  {
    id: "leather-cardholder",
    categorySlug: "leather-goods",
    schoolAr: "جلد طبيعي يدوي",
    schoolEn: "Handmade Natural Leather",
    minNetEgp: 450,
    medianNetEgp: 620,
    maxNetEgp: 900,
    keywordsAr: ["جلد", "جلد طبيعي", "حافظة كروت", "محفظة كروت", "شغل يدوي", "خياطة جلد"],
    keywordsEn: ["leather", "cardholder", "card holder", "wallet", "handmade leather"],
  },
  {
    id: "leather-tote",
    categorySlug: "leather-goods",
    schoolAr: "جلد طبيعي يدوي",
    schoolEn: "Handmade Natural Leather",
    minNetEgp: 2200,
    medianNetEgp: 3400,
    maxNetEgp: 6000,
    keywordsAr: ["جلد", "جلد طبيعي", "شنطة", "شنطة توت", "حقيبة يد", "شغل يدوي"],
    keywordsEn: ["leather", "tote", "tote bag", "bag", "handbag", "handmade leather"],
  },
  {
    id: "el-sagha-brass-coffee-pot",
    categorySlug: "brass",
    schoolAr: "نحاس الصاغة",
    schoolEn: "El-Sagha Hammered Brass",
    minNetEgp: 350,
    medianNetEgp: 700,
    maxNetEgp: 1380,
    keywordsAr: ["نحاس", "نحاس مطروق", "الصاغة", "كنكة", "دلة قهوة", "راكوة", "مطرقة"],
    keywordsEn: ["brass", "copper", "el-sagha", "sagha", "coffee pot", "dallah", "hammered"],
  },
  {
    id: "cairo-glass-carafe",
    categorySlug: "glass",
    schoolAr: "زجاج منفوخ بالقاهرة",
    schoolEn: "Cairo Handblown Glass",
    minNetEgp: 480,
    medianNetEgp: 800,
    maxNetEgp: 1400,
    keywordsAr: ["زجاج", "زجاج منفوخ", "قارورة", "إبريق", "زجاج يدوي", "القاهرة"],
    keywordsEn: ["glass", "handblown", "blown glass", "carafe", "pitcher", "cairo"],
  },
  {
    id: "assiut-tally-shawl",
    categorySlug: "tally",
    schoolAr: "تلي أسيوط",
    schoolEn: "Assiut Tally",
    minNetEgp: 1700,
    medianNetEgp: 3200,
    maxNetEgp: 6500,
    keywordsAr: ["تلي", "تلي أسيوط", "شال", "طرحة", "خيط فضي", "أسيوط", "تطريز فضي"],
    keywordsEn: ["tally", "assiut", "shawl", "silver thread", "silver embroidery", "wrap"],
  },
  {
    id: "akhmim-cotton-throw",
    categorySlug: "cotton-throw",
    schoolAr: "نسيج أخميم",
    schoolEn: "Akhmim Handloom Cotton",
    minNetEgp: 680,
    medianNetEgp: 1200,
    maxNetEgp: 2100,
    keywordsAr: ["أخميم", "نسيج أخميم", "قطن", "بطانية قطن", "كوفيرتا", "نسيج يدوي"],
    keywordsEn: ["akhmim", "cotton", "throw", "blanket", "handloom", "woven"],
  },
  {
    id: "nubian-palm-basket",
    categorySlug: "basketry",
    schoolAr: "خوص نوبي",
    schoolEn: "Nubian Palm Basketry",
    minNetEgp: 320,
    medianNetEgp: 600,
    maxNetEgp: 1100,
    keywordsAr: ["خوص", "سعف", "سلة", "سلة خوص", "نوبي", "نسيج سعف", "أسوان"],
    keywordsEn: ["palm", "basket", "basketry", "nubian", "palm frond", "woven basket"],
  },
];

const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0629/g, "\u0647")
    .replace(/[\u0640]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function tokenize(input: string): string[] {
  const normalized = normalize(input);
  return normalized.length === 0 ? [] : normalized.split(" ").filter((token) => token.length > 0);
}

function haystackFor(comp: CraftBenchmark): string {
  return normalize(
    [
      comp.categorySlug,
      comp.schoolAr,
      comp.schoolEn,
      ...comp.keywordsAr,
      ...comp.keywordsEn,
    ].join(" "),
  );
}

export function findMatchingComps(query: string, categorySlug?: string): CraftBenchmark[] {
  const pool = categorySlug
    ? EGYPTIAN_MARKET_COMPS.filter((comp) => comp.categorySlug === categorySlug)
    : EGYPTIAN_MARKET_COMPS;

  const tokens = tokenize(query);
  if (tokens.length === 0) {
    return [...pool];
  }

  const scored = pool.map((comp) => {
    const haystack = haystackFor(comp);
    const score = tokens.reduce(
      (total, token) => (haystack.includes(token) ? total + 1 : total),
      0,
    );
    return { comp, score };
  });

  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.comp);
}
