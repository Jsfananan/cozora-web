import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, createAdminToken, isAdmin, safeEqual } from "@/lib/adminAuth";

// GET: is this browser signed in? Used by the admin layout.
export async function GET() {
  if (await isAdmin()) return NextResponse.json({ authenticated: true });
  return NextResponse.json({ authenticated: false }, { status: 401 });
}

export async function POST(request: NextRequest) {
  const { email, password } = await request.json().catch(() => ({}));

  const adminEmail = process.env.ADMIN_EMAIL || "admin@cozora.org";
  const adminPassword = process.env.ADMIN_PASSWORD || "";

  if (!adminPassword) {
    return NextResponse.json(
      { error: "Admin login not configured" },
      { status: 503 }
    );
  }

  const ok =
    typeof email === "string" &&
    typeof password === "string" &&
    safeEqual(email, adminEmail) &&
    safeEqual(password, adminPassword);
  const token = ok ? createAdminToken() : null;

  if (!token) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(ADMIN_COOKIE, token.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: token.maxAge,
  });
  return response;
}

// DELETE: sign out.
export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
