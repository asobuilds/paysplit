import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, createSession } from "@/lib/auth";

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
  } catch (error: any) {
    console.error("Registration Error:", error);
    // Prisma P2002 = Unique constraint failed (email already exists)
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "Email already exists" }, { status: 400 });
    }
    // Return the actual error message to the frontend
    return NextResponse.json({ error: error.message || "Registration failed" }, { status: 400 });
  }
}