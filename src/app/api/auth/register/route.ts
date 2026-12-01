import { NextResponse } from "next/server";
import { createSession, registerUser } from "@/lib/auth";
import { registerSchema, zodMessage } from "@/lib/validation";
import { checkOrigin, checkRateLimit, getClientIp, jsonError } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!checkOrigin(request)) return jsonError("Origen no permitido.", 403);
  const ip = getClientIp(request);
  const limited = checkRateLimit(`register:${ip}`, 5, 10 * 60_000);
  if (!limited.ok) return jsonError("Demasiados intentos. Intenta más tarde.", 429);

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) return jsonError(zodMessage(parsed.error), 422);

    const user = await registerUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      phone: parsed.data.phone || undefined,
    });
    await createSession(user);
    return NextResponse.json(
      {
        ok: true,
        user: {
          name: user.name,
          email: user.email,
          role: user.role,
        },
        redirect: "/cuenta",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[register]", error);
    return jsonError(
      error instanceof Error
        ? error.message
        : "No pudimos crear tu cuenta. Intenta de nuevo.",
      400,
    );
  }
}
