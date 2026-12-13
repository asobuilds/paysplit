import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { hashPassword, createSession } from "@/lib/auth"


const registerUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
})
export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    const hashedPassword = await hashPassword(password);

    // Direct DB call (no retry wrapper)
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword }
    });

    await createSession(user.id);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("Database operation failed:", error instanceof Error ? error.message : "Unknown error");
    // Prisma P2002 = Unique constraint failed (email already exists)
    if (typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === "P2002") {
      return NextResponse.json({ error: "Email already exists" }, { status: 400 });
    }
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}