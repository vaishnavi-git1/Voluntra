import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET);
export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(key());
  cookies().set("session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 604800 });
}
export async function getUser() {
  const token = cookies().get("session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const u = await db.user.findUnique({ where: { id: String(payload.uid) }, include: { org: true } });
    return u && u.status === "ACTIVE" ? u : null;
  } catch { return null; }
}
export async function requireUser(role?: "VOLUNTEER" | "ORG" | "ADMIN") {
  const u = await getUser();
  if (!u) redirect("/login");
  if (role && u.role !== role) redirect("/dashboard");
  return u;
}
