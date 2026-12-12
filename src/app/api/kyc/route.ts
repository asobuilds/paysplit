import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { verifyBVN } from "@/lib/bytid";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const kycSchema = z.object({
  bvn: z
    .string()
    .trim()
    .regex(/^\d{11}$/, "BVN must be exactly 11 digits"),
});

// Splits a display name into first/last, falling back to the sandbox values
// "Test" / "User" when no name is on file.
function splitName(name?: string | null): [string, string] {
  const trimmed = (name ?? "").trim();
  if (!trimmed) return ["Test", "User"];

  const parts = trimmed.split(/\s+/);
  const first = parts[0];
  const last = parts.length > 1 ? parts.slice(1).join(" ") : "User";
  return [first, last];
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = kycSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;
  const { bvn } = parsed.data;

  try {
    // The session only carries userId, so resolve the user's name for Bytid.
    const user = await prisma.user
      .findUnique({
        where: { id: userId },
        select: { name: true },
      })
      .catch(() => null);

    const [firstName, lastName] = splitName(user?.name);

    const result = await verifyBVN(bvn, firstName, lastName);

    const resultStatus =
      typeof result.status === "string" ? result.status : undefined;
    const isVerified =
      result.success === true || resultStatus === "verified";

    if (!isVerified) {
      return NextResponse.json(
        { error: result.message ?? "BVN verification failed" },
        { status: 400 }
      );
    }

    const collectionAccountNumber = `99${Math.floor(
      Math.random() * 100000000
    )
      .toString()
      .padStart(8, "0")}`;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        kycStatus: "VERIFIED",
        collectionAccountNumber,
      },
      select: {
        id: true,
        email: true,
        name: true,
        kycStatus: true,
        collectionAccountNumber: true,
        collectionBankName: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error(
      "KYC verification failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
