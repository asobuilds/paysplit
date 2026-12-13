import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { verifyPassword, createSession } from "@/lib/auth"

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();

const loginUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { email, password } = body as { email: string; password: string };


  if (!email || !password) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    // Direct DB call (no retry wrapper)
    const user = await prisma.user.findUnique({
      where: { email },
    });


    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Verify password
    const isValid = await verifyPassword(password, user.password as string);


    if (!isValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Create session
    await createSession(user.id);

    return NextResponse.json({ success: true, user: { id: user.id, email } });
  } catch (error) {
    console.error("Database operation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}