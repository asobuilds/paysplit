import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const payCycle = await prisma.payCycle.findFirst({
    where: { id, userId: session.userId },
    include: { splits: true },
  });

  if (!payCycle) {
    return NextResponse.json({ error: "PayCycle not found" }, { status: 404 });
  }

  return NextResponse.json(payCycle);
}
