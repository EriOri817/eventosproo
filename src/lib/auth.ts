import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { SessionUser } from "@/types";
import { getAuthSecret, hasOdoo } from "@/lib/env";
import { addDemoUser, findDemoUser } from "@/lib/demo-store";
import {
  authenticateOdoo,
  createOdooPortalUser,
  isOdooAdmin,
  OdooError,
} from "@/lib/odoo/client";

export const SESSION_COOKIE = "eventospro_session";

function secretKey() {
  return new TextEncoder().encode(getAuthSecret());
}

export async function signSession(user: SessionUser) {
  const maxAge = user.role === "admin" ? 60 * 60 * 8 : 60 * 60 * 24 * 7;
  const token = await new SignJWT({
    odooUid: user.odooUid,
    partnerId: user.partnerId,
    email: user.email,
    name: user.name,
    role: user.role,
    demo: user.demo ?? false,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(secretKey());
  return { token, maxAge };
}

export async function createSession(user: SessionUser) {
  const { token, maxAge } = await signSession(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  return user;
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (
      typeof payload.odooUid !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "admin" && payload.role !== "customer")
    ) {
      return null;
    }
    return {
      odooUid: payload.odooUid,
      partnerId:
        typeof payload.partnerId === "number" ? payload.partnerId : 0,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      demo: Boolean(payload.demo),
    };
  } catch {
    return null;
  }
}

export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function loginUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();

  // En desarrollo permitimos las cuentas demo aunque Odoo esté configurado.
  // En producción (NODE_ENV=production) esto se desactiva.
  const allowLocalDemo =
    process.env.NODE_ENV !== "production" &&
    process.env.ALLOW_DEMO_ACCOUNTS !== "false";
  if (allowLocalDemo) {
    const demo = findDemoUser(normalizedEmail);
    if (demo && demo.password === password) {
      return {
        odooUid: demo.odooUid,
        partnerId: demo.partnerId,
        email: demo.email,
        name: demo.name,
        role: demo.role,
        demo: true,
      };
    }
  }

  if (hasOdoo()) {
    const profile = await authenticateOdoo(normalizedEmail, password);
    const admin = await isOdooAdmin(profile.uid, normalizedEmail);
    return {
      odooUid: profile.uid,
      partnerId: profile.partnerId,
      email: normalizedEmail,
      name: profile.name,
      role: admin ? ("admin" as const) : ("customer" as const),
      demo: false,
    };
  }

  const user = findDemoUser(normalizedEmail);
  if (!user || user.password !== password) {
    throw new Error("Correo o contraseña incorrectos.");
  }
  return {
    odooUid: user.odooUid,
    partnerId: user.partnerId,
    email: user.email,
    name: user.name,
    role: user.role,
    demo: user.demo,
  };
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const email = input.email.trim().toLowerCase();
  if (hasOdoo()) {
    const created = await createOdooPortalUser({
      name: input.name,
      email,
      password: input.password,
      phone: input.phone,
    });
    const profile = await authenticateOdoo(email, input.password).catch((error) => {
      if (error instanceof OdooError) {
        throw new OdooError(
          `Tu usuario se creó en Odoo, pero no se pudo iniciar sesión automáticamente: ${error.message}`,
        );
      }
      throw error;
    });
    return {
      odooUid: profile.uid || created.uid,
      partnerId: profile.partnerId || created.partnerId,
      email,
      name: input.name,
      role: "customer" as const,
      demo: false,
    };
  }

  const user = addDemoUser({
    odooUid: 1000 + Math.floor(Math.random() * 9000),
    partnerId: 1000 + Math.floor(Math.random() * 9000),
    email,
    name: input.name,
    role: "customer",
    demo: true,
    password: input.password,
  });
  return {
    odooUid: user.odooUid,
    partnerId: user.partnerId,
    email: user.email,
    name: user.name,
    role: user.role,
    demo: user.demo,
  };
}

export async function requireSession(nextPath?: string) {
  const session = await getSession();
  if (!session) {
    redirect(
      `/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`,
    );
  }
  return session;
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "admin") redirect("/cuenta");
  return session;
}

export function safeNextPath(value: string | null | undefined, fallback: string) {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
