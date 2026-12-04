import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "heif", "avif"]);

function isLikelySvg(buf: Buffer): boolean {
  const head = buf.subarray(0, 512).toString("utf8").trimStart().toLowerCase();
  return head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"));
}

/**
 * Quarantine media sanitizer:
 * - Rejects SVGs outright (stored XSS defense)
 * - Verifies raster image format via sharp magic/decoder inspection
 * - Strips ALL EXIF/IPTC/GPS metadata (protects home-based artisans' privacy)
 * - Re-encodes clean WebP buffer (max 1024px analysis/display copy)
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing image file" }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 10 MB" },
        { status: 400 },
      );
    }
    if (file.type.toLowerCase().includes("svg")) {
      return NextResponse.json(
        { error: "SVG uploads are strictly prohibited" },
        { status: 415 },
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    if (isLikelySvg(inputBuffer)) {
      return NextResponse.json(
        { error: "SVG or XML payloads are strictly prohibited" },
        { status: 415 },
      );
    }

    const metadata = await sharp(inputBuffer).metadata();
    if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
      return NextResponse.json(
        { error: "Unsupported raster image format" },
        { status: 415 },
      );
    }

    const sanitizedBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1024, height: 1280, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    const sanitizedMeta = await sharp(sanitizedBuffer).metadata();

    return NextResponse.json({
      ok: true,
      mimeType: "image/webp",
      exifStripped: true,
      originalFormat: metadata.format,
      width: sanitizedMeta.width ?? null,
      height: sanitizedMeta.height ?? null,
      bytes: sanitizedBuffer.byteLength,
      previewDataUrl: `data:image/webp;base64,${sanitizedBuffer.toString("base64")}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Image decode or sanitization failed" },
      { status: 400 },
    );
  }
}
