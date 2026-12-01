import { NextResponse } from "next/server";
import { createSession, loginUser, safeNextPath } from "@/lib/auth";
import { loginSchema, zodMessage } from "@/lib/validation";
import { checkOrigin, checkRateLimit, getClientIp, jsonError } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!checkOrigin(request)) return jsonError("Origen no permitido.", 403);
  const ip = getClientIp(request);
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return jsonError(zodMessage(parsed.error), 422);

    const limited = checkRateLimit(
      `login:${ip}:${parsed.data.email.toLowerCase()}`,
      8,
      60_000,
    );
    if (!limited.ok) return jsonError("Demasiados intentos. Espera un minuto.", 429);

    const user = await loginUser(parsed.data.email, parsed.data.password);
    await createSession(user);
    const fallback = user.role === "admin" ? "/admin" : "/cuenta";
    return NextResponse.json({
      ok: true,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
      redirect: safeNextPath(parsed.data.next, fallback),
    });
  } catch (error) {
    console.error("[login]", error);
    return jsonError(
      error instanceof Error ? error.message : "No pudimos iniciar sesión.",
      401,
    );
  }
}
