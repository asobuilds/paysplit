import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MOCK_USER_ID = "user_123";

export async function GET() {
  const payCycles = await prisma.payCycle.findMany({
    where: { userId: MOCK_USER_ID },
    include: { splits: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(payCycles);
}
