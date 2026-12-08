import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { hash, compare } from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-do-not-use-in-prod";
const COOKIE_NAME = "paysplit_session";

export async function hashPassword(password: string) {
  return await hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return await compare(password, hash);
}

export async function createSession(userId: string) {
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const secret = new TextEncoder().encode(JWT_SECRET);

  const payload = { userId, exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60 };
  const token = await new SignJWT(payload).setExpirationTime(expires).sign(secret);

  return token;
}

export async function getSession(): Promise<string | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(COOKIE_NAME)?.value;

  if (!sessionCookie) return null;

  try {
    const { payload } = await jwtVerify(
      sessionCookie,
      new TextEncoder().encode(JWT_SECRET)
    );
    return payload.userId as string;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    expires: new Date(0),
  });
}