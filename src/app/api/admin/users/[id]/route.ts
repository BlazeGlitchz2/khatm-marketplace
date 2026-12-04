import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, sanitizeUser } from "@/lib/auth";
import { updateUser } from "@/lib/store";

export const runtime = "nodejs";

const patchUserSchema = z.object({
  role: z.enum(["buyer", "artisan", "curator", "admin"]).optional(),
  status: z.enum(["active", "suspended"]).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (currentUser.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (
    id === currentUser.id &&
    ((parsed.data.role && parsed.data.role !== "admin") ||
      parsed.data.status === "suspended")
  ) {
    return NextResponse.json(
      { error: "Cannot demote or suspend your own active admin account" },
      { status: 400 },
    );
  }

  const updated = updateUser(id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, user: sanitizeUser(updated) });
}
