import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const userId = await getSession();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payCycles = await prisma.payCycle.findMany({
    where: { userId },
    include: { splits: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(payCycles);
}