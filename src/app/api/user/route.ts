import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession, hashPassword, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

const updateUserSchema = z
  .object({
    name: z.string().min(1).max(100).optional(),
    avatarUrl: z.string().max(500000).optional(),
    expectedSalaryDate: z.number().int().min(1).max(31).nullable().optional(),
    currentPassword: z.string().min(1).optional(),
    newPassword: z.string().min(8).optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.avatarUrl !== undefined ||
      data.expectedSalaryDate !== undefined ||
      (data.currentPassword && data.newPassword),
    { message: "Must provide a name, avatar, salary date, or both passwords" }
  );

export async function PATCH(request: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // If updating password, verify current password first
    if (data.currentPassword && data.newPassword) {
      const isValid = await verifyPassword(data.currentPassword, user.password);
      if (!isValid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 400 }
        );
      }

      const hashed = await hashPassword(data.newPassword);
      const updated = await prisma.user.update({
        where: { id: userId },
        data: { password: hashed },
      });

      return NextResponse.json({ success: true, message: "Password updated" });
    }

    // Update profile fields (name, avatar, expected salary date)
    if (
      data.name !== undefined ||
      data.avatarUrl !== undefined ||
      data.expectedSalaryDate !== undefined
    ) {
      const updateData: Record<string, unknown> = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl;
      if (data.expectedSalaryDate !== undefined) {
        updateData.expectedSalaryDate = data.expectedSalaryDate;
      }

      await prisma.user.update({
        where: { id: userId },
        data: updateData,
      });

      return NextResponse.json({ success: true, message: "Profile updated" });
    }

    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  } catch (error) {
    console.error("Database operation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
