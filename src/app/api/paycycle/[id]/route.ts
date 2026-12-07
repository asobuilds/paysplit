import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MOCK_USER_ID = "user_123";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  const payCycle = await prisma.payCycle.findFirst({
    where: { id, userId: MOCK_USER_ID },
    include: { splits: true },
  });

  if (!payCycle) {
    return NextResponse.json({ error: "PayCycle not found" }, { status: 404 });
  }

  return NextResponse.json(payCycle);
}
