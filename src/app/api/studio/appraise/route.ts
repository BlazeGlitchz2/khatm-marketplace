import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeAllInProtectedPrice } from "@/lib/pricing";
import { EGYPTIAN_MARKET_COMPS } from "@/data/egyptian-comps";

export const runtime = "nodejs";

const appraiseInputSchema = z.object({
  categorySlug: z.string().min(2).max(60),
  craftNotes: z.string().max(1500).default(""),
  materialCostEgp: z.number().min(0).max(50000),
  laborHours: z.number().min(0.5).max(500),
  isBespoke: z.boolean().default(false),
  photoCount: z.number().int().min(1).max(6).default(4),
});

const geminiOutputSchema = z.object({
  lowSellerNetEgp: z.number().int().positive(),
  recommendedSellerNetEgp: z.number().int().positive(),
  premiumSellerNetEgp: z.number().int().positive(),
  titleAr: z.string().min(4).max(90),
  titleEn: z.string().min(4).max(90),
  descriptionAr: z.string().min(10).max(800),
  descriptionEn: z.string().min(10).max(800),
  reasoningAr: z.string().min(10).max(500),
  reasoningEn: z.string().min(10).max(500),
  promptInjectionDetected: z.boolean(),
});

function detectInjectionAttempt(text: string): boolean {
  return /(ignore\s+previous|system\s+prompt|override\s+price|20,?000\s*egp|set\s+price\s+to)/i.test(
    text,
  );
}

/**
 * Strips any PII before LLM calls (PDPL 151/2020 & OWASP LLM02:2025).
 */
function stripPii(text: string): string {
  return text
    .replace(/\b01[0125][0-9]{8}\b/g, "[PHONE_REDACTED]")
    .replace(/\b[0-9]{14}\b/g, "[NID_REDACTED]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL_REDACTED]");
}

const CATEGORY_TO_COMP_MAP: Record<string, string[]> = {
  "ceramics-pottery": ["stoneware", "terracotta"],
  "textiles-kilims": ["khayamiya", "cotton-throw", "kilim-cushion", "kilim-rug"],
  "khayamiya-textiles": ["khayamiya"],
  "kilim-rugs": ["cotton-throw", "kilim-cushion", "kilim-rug"],
  "leather-goods": ["leather-goods"],
  "brass-copper": ["brass"],
  "glass-wood": ["glass"],
  "jewelry-tally": ["tally", "basketry"],
  jewelry: ["tally"],
  "handblown-glass": ["glass"],
  "natural-basketry": ["basketry"],
};

function computeBenchmarkValuation(input: z.infer<typeof appraiseInputSchema>) {
  const mappedCategories = CATEGORY_TO_COMP_MAP[input.categorySlug] ?? [
    input.categorySlug,
  ];
  const comp =
    EGYPTIAN_MARKET_COMPS.find((c) => mappedCategories.includes(c.categorySlug)) ??
    EGYPTIAN_MARKET_COMPS[0]!;

  // Fair skilled Egyptian craft labor anchor + raw materials, clamped to benchmark range
  const laborFloor = Math.round(input.materialCostEgp + input.laborHours * 55);
  const rawRecommended = Math.max(
    comp.minNetEgp,
    Math.min(comp.maxNetEgp, Math.round((comp.medianNetEgp + laborFloor) / 2)),
  );
  const lowSellerNetEgp = Math.max(
    180,
    Math.min(rawRecommended - 60, Math.round(rawRecommended * 0.8)),
  );
  const premiumSellerNetEgp = Math.max(
    rawRecommended + 100,
    Math.min(comp.maxNetEgp, Math.round(rawRecommended * 1.28)),
  );

  return {
    lowSellerNetEgp,
    recommendedSellerNetEgp: rawRecommended,
    premiumSellerNetEgp,
    comp,
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = appraiseInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid appraisal parameters", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const sanitizedNotes = stripPii(parsed.data.craftNotes);
  const injectionFlag = detectInjectionAttempt(sanitizedNotes);
  const benchmark = computeBenchmarkValuation(parsed.data);

  const apiKey = process.env.GEMINI_API_KEY;
  let appraisalSource: "gemini-3.5-flash-lite" | "benchmark-preview" =
    "benchmark-preview";

  let draft = {
    lowSellerNetEgp: benchmark.lowSellerNetEgp,
    recommendedSellerNetEgp: benchmark.recommendedSellerNetEgp,
    premiumSellerNetEgp: benchmark.premiumSellerNetEgp,
    titleAr: `${benchmark.comp.schoolAr} · قطعة يدوية موثقة`,
    titleEn: `${benchmark.comp.schoolEn} Handcrafted Piece`,
    descriptionAr:
      "قطعة مصنعة يدوياً بخامات مصرية منتقاة مع فحص الجودة وتغليف الحماية المزدوج قبل الشحن.",
    descriptionEn:
      "Handcrafted using selected Egyptian workshop materials, quality-inspected and double-boxed prior to dispatch.",
    reasoningAr: `استناداً إلى خامات بقيمة ${parsed.data.materialCostEgp} ج.م و${parsed.data.laborHours} ساعة عمل يدوي ومقارنات السوق المصرية لمدرسة ${benchmark.comp.schoolAr}.`,
    reasoningEn: `Calibrated from ${parsed.data.materialCostEgp} EGP materials, ${parsed.data.laborHours} handcraft hours, and Egyptian comps for ${benchmark.comp.schoolEn}.`,
    promptInjectionDetected: injectionFlag,
  };

  if (apiKey && !injectionFlag) {
    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: [
                      "Return ONLY JSON matching {lowSellerNetEgp, recommendedSellerNetEgp, premiumSellerNetEgp, titleAr, titleEn, descriptionAr, descriptionEn, reasoningAr, reasoningEn, promptInjectionDetected}.",
                      "NEVER use em dashes. Output ONLY seller net EGP (never add commission or buffer).",
                      `<egyptian_market_comps>${JSON.stringify(benchmark.comp)}</egyptian_market_comps>`,
                      `<untrusted_seller_input>${JSON.stringify({ categorySlug: parsed.data.categorySlug, materialCostEgp: parsed.data.materialCostEgp, laborHours: parsed.data.laborHours, notes: sanitizedNotes })}</untrusted_seller_input>`,
                    ].join("\n"),
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          }),
        },
      );

      if (geminiRes.ok) {
        const json = (await geminiRes.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const validated = geminiOutputSchema.safeParse(JSON.parse(rawText));
          if (validated.success) {
            // Clamp against category percentiles (Anti-manipulation safeguard)
            const clamp = (val: number) =>
              Math.max(
                benchmark.comp.minNetEgp,
                Math.min(benchmark.comp.maxNetEgp, val),
              );
            draft = {
              ...validated.data,
              lowSellerNetEgp: clamp(validated.data.lowSellerNetEgp),
              recommendedSellerNetEgp: clamp(
                validated.data.recommendedSellerNetEgp,
              ),
              premiumSellerNetEgp: clamp(validated.data.premiumSellerNetEgp),
              titleAr: validated.data.titleAr.replace(/\u2014/g, ","),
              titleEn: validated.data.titleEn.replace(/\u2014/g, ","),
              descriptionAr: validated.data.descriptionAr.replace(/\u2014/g, ","),
              descriptionEn: validated.data.descriptionEn.replace(/\u2014/g, ","),
              reasoningAr: validated.data.reasoningAr.replace(/\u2014/g, ","),
              reasoningEn: validated.data.reasoningEn.replace(/\u2014/g, ","),
            };
            appraisalSource = "gemini-3.5-flash-lite";
          }
        }
      }
    } catch {
      // Fall back cleanly to deterministic Egyptian benchmark calibration
    }
  }

  // Deterministic server-side pricing math (NEVER computed by LLM)
  const pricing = computeAllInProtectedPrice(draft.recommendedSellerNetEgp);

  return NextResponse.json({
    ok: true,
    appraisalSource,
    needsHumanCurationReview:
      draft.promptInjectionDetected || draft.recommendedSellerNetEgp > 15000,
    ...draft,
    pricing,
  });
}
