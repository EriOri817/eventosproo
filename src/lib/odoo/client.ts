import "server-only";

import { getAdminEmails, getOdooConfig, type OdooConfig } from "@/lib/env";

export class OdooError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = "OdooError";
    this.status = status;
    this.code = code;
  }
}

type OdooParams = Record<string, unknown>;

function configOrThrow(): OdooConfig {
  const config = getOdooConfig();
  if (!config) {
    throw new OdooError(
      "Odoo no está configurado. Agrega ODOO_URL, ODOO_DB y ODOO_API_KEY.",
    );
  }
  return config;
}

async function parseError(response: Response) {
  let message = `Odoo respondió ${response.status}`;
  let code: string | undefined;
  try {
    const body = (await response.json()) as {
      message?: string;
      name?: string;
      code?: string;
      arguments?: unknown[];
    };
    if (body?.message) message = body.message;
    if (body?.name) code = body.name;
  } catch {
    // Respuesta no JSON.
  }
  return new OdooError(message, response.status, code);
}

async function json2Call(
  config: OdooConfig,
  model: string,
  method: string,
  params: OdooParams,
) {
  const response = await fetch(`${config.url}/json/2/${model}/${method}`, {
    method: "POST",
    headers: {
      Authorization: `bearer ${config.apiKey}`,
      "Content-Type": "application/json; charset=utf-8",
      "X-Odoo-Database": config.db,
      "User-Agent": "EventosPro/1.0",
    },
    body: JSON.stringify(params),
    cache: "no-store",
    signal: AbortSignal.timeout(config.timeoutMs),
  });

  if (!response.ok) throw await parseError(response);
  if (response.status === 204) return null;
  return response.json() as Promise<unknown>;
}

type RpcAuth = {
  cookie: string;
  uid: number;
};

let rpcAuthCache: { key: string; auth: RpcAuth } | null = null;

async function jsonRpcAuthenticate(config: OdooConfig): Promise<RpcAuth> {
  const cacheKey = `${config.url}|${config.db}|${config.apiUser ?? ""}`;
  if (rpcAuthCache?.key === cacheKey) return rpcAuthCache.auth;

  if (!config.apiUser) {
    throw new OdooError(
      "ODOO_API_USER es obligatorio cuando ODOO_API_MODE=jsonrpc.",
    );
  }

  const response = await fetch(`${config.url}/web/session/authenticate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "call",
      params: {
        db: config.db,
        login: config.apiUser,
        password: config.apiKey,
      },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(config.timeoutMs),
  });

  if (!response.ok) throw await parseError(response);

  const payload = (await response.json()) as {
    result?: { uid?: number };
    error?: { message?: string };
  };
  if (payload.error || !payload.result?.uid) {
    throw new OdooError(
      payload.error?.message ?? "No se pudo autenticar con Odoo por JSON-RPC.",
      401,
    );
  }

  const setCookie = response.headers.get("set-cookie");
  const cookie = setCookie
    ? setCookie
        .split(",")
        .map((part) => part.split(";")[0]?.trim())
        .filter(Boolean)
        .join("; ")
    : "";

  const auth = { cookie, uid: payload.result.uid };
  rpcAuthCache = { key: cacheKey, auth };
  return auth;
}

async function jsonRpcCall(
  config: OdooConfig,
  model: string,
  method: string,
  args: unknown[],
  kwargs: OdooParams = {},
) {
  const auth = await jsonRpcAuthenticate(config);
  const response = await fetch(`${config.url}/web/dataset/call_kw`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(auth.cookie ? { Cookie: auth.cookie } : {}),
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "call",
      params: { model, method, args, kwargs },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(config.timeoutMs),
  });

  if (!response.ok) throw await parseError(response);

  const payload = (await response.json()) as {
    result?: unknown;
    error?: { message?: string; data?: { message?: string } };
  };
  if (payload.error) {
    throw new OdooError(
      payload.error.data?.message ??
        payload.error.message ??
        "Error al llamar a Odoo.",
    );
  }
  return payload.result;
}

async function callOdoo(
  model: string,
  method: string,
  params: OdooParams,
  rpc?: { args: unknown[]; kwargs?: OdooParams },
) {
  const config = configOrThrow();
  if (config.mode === "jsonrpc") {
    return jsonRpcCall(config, model, method, rpc?.args ?? [], rpc?.kwargs ?? {});
  }
  return json2Call(config, model, method, params);
}

export async function odooSearchRead<T = Record<string, unknown>>(
  model: string,
  domain: unknown[] = [],
  fields: string[] = [],
  options: { limit?: number; offset?: number; order?: string } = {},
) {
  return (await callOdoo(
    model,
    "search_read",
    {
      domain,
      fields,
      limit: options.limit,
      offset: options.offset,
      order: options.order,
    },
    {
      args: [domain],
      kwargs: {
        fields,
        limit: options.limit,
        offset: options.offset,
        order: options.order,
      },
    },
  )) as T[];
}

export async function odooRead<T = Record<string, unknown>>(
  model: string,
  ids: number[],
  fields: string[] = [],
) {
  return (await callOdoo(
    model,
    "read",
    { ids, fields },
    { args: [ids], kwargs: { fields } },
  )) as T[];
}

function extractCreateId(result: unknown): number {
  if (typeof result === "number") return result;
  if (Array.isArray(result) && typeof result[0] === "number") return result[0];
  throw new OdooError("Odoo no devolvió un ID al crear el registro.");
}

export async function odooCreate(model: string, vals: OdooParams) {
  try {
    const result = await callOdoo(
      model,
      "create",
      { vals },
      { args: [vals] },
    );
    return extractCreateId(result);
  } catch (error) {
    // Odoo 20 cambió create(vals) por create(vals_list); JSON-2 lo refleja.
    if (error instanceof OdooError && /vals_list/i.test(error.message)) {
      const result = await callOdoo(
        model,
        "create",
        { vals_list: [vals] },
        { args: [[vals]] },
      );
      return extractCreateId(result);
    }
    throw error;
  }
}

export async function odooWrite(
  model: string,
  ids: number[],
  vals: OdooParams,
) {
  return (await callOdoo(
    model,
    "write",
    { ids, vals },
    { args: [ids, vals] },
  )) as boolean;
}

export async function odooAction(
  model: string,
  method: string,
  ids: number[],
  context?: OdooParams,
) {
  return callOdoo(
    model,
    method,
    { ids, context },
    { args: [ids], kwargs: context ? { context } : {} },
  );
}

export async function odooSearchCount(model: string, domain: unknown[] = []) {
  return (await callOdoo(
    model,
    "search_count",
    { domain },
    { args: [domain] },
  )) as number;
}

export async function authenticateOdoo(login: string, password: string) {
  const config = configOrThrow();
  const response = await fetch(`${config.url}/web/session/authenticate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "call",
      params: { db: config.db, login, password },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(config.timeoutMs),
  });

  if (!response.ok) throw await parseError(response);

  const payload = (await response.json()) as {
    result?: {
      uid?: number;
      partner_id?: number;
      name?: string;
      username?: string;
      email?: string;
    };
    error?: { message?: string; data?: { message?: string } };
  };

  if (payload.error || !payload.result?.uid) {
    throw new OdooError(
      payload.error?.data?.message ??
        payload.error?.message ??
        "Correo o contraseña incorrectos.",
      401,
    );
  }

  return {
    uid: payload.result.uid,
    partnerId: payload.result.partner_id ?? 0,
    name: payload.result.name ?? login,
    email: payload.result.email ?? payload.result.username ?? login,
  };
}

export async function getOdooVersion() {
  const config = configOrThrow();
  const response = await fetch(`${config.url}/web/version`, {
    cache: "no-store",
    signal: AbortSignal.timeout(config.timeoutMs),
  });
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as {
    version?: string;
    version_info?: unknown[];
  };
}

export async function getOdooHealth() {
  const started = Date.now();
  try {
    const config = configOrThrow();
    const [version, companies] = await Promise.all([
      getOdooVersion().catch(() => null),
      odooSearchRead<{ id: number; name: string }>(
        "res.company",
        [],
        ["id", "name"],
        { limit: 1 },
      ),
    ]);
    return {
      ok: true,
      latencyMs: Date.now() - started,
      version: version?.version ?? "desconocida",
      database: config.db,
      company: companies[0]?.name ?? null,
      mode: config.mode,
    };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

export async function isOdooAdmin(uid: number, email: string) {
  if (getAdminEmails().includes(email.toLowerCase())) return true;

  let groupIds: number[] = [];
  try {
    const [user] = await odooRead<{ group_ids?: number[] }>(
      "res.users",
      [uid],
      ["group_ids"],
    );
    groupIds = user?.group_ids ?? [];
  } catch {
    try {
      const [user] = await odooRead<{ groups_id?: [number, string][] }>(
        "res.users",
        [uid],
        ["groups_id"],
      );
      groupIds = (user?.groups_id ?? []).map(([id]) => id);
    } catch {
      return false;
    }
  }

  if (!groupIds.length) return false;
  try {
    const groups = await odooSearchRead<{ name: string }>(
      "res.groups",
      [["id", "in", groupIds]],
      ["name"],
      { limit: 100 },
    );
    return groups.some((group) => {
      const name = group.name.toLowerCase();
      return (
        name.includes("settings") ||
        name.includes("administrador") ||
        name.includes("administrator") ||
        name.includes("sales manager") ||
        name.includes("gerente de ventas")
      );
    });
  } catch {
    return false;
  }
}

export async function createOdooPortalUser(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const existing = await odooSearchRead<{ id: number }>(
    "res.users",
    [["login", "=", input.email]],
    ["id"],
    { limit: 1 },
  );
  if (existing.length) {
    throw new OdooError("Ya existe una cuenta con este correo.", 409);
  }

  let partnerId: number;
  const partners = await odooSearchRead<{ id: number }>(
    "res.partner",
    [["email", "=", input.email]],
    ["id"],
    { limit: 1 },
  );
  if (partners.length) {
    partnerId = partners[0].id;
  } else {
    partnerId = await odooCreate("res.partner", {
      name: input.name,
      email: input.email,
      phone: input.phone ?? false,
      customer_rank: 1,
    });
  }

  const portalData = await odooSearchRead<{ res_id: number }>(
    "ir.model.data",
    [
      ["module", "=", "base"],
      ["name", "=", "group_portal"],
    ],
    ["res_id"],
    { limit: 1 },
  );
  let portalGroupId = portalData[0]?.res_id;
  if (!portalGroupId) {
    const groups = await odooSearchRead<{ id: number }>(
      "res.groups",
      [["name", "ilike", "portal"]],
      ["id"],
      { limit: 1 },
    );
    portalGroupId = groups[0]?.id;
  }
  if (!portalGroupId) {
    throw new OdooError(
      "No se encontró el grupo Portal en Odoo. No se creó el usuario para evitar asignar permisos internos.",
    );
  }

  const vals: OdooParams = {
    name: input.name,
    login: input.email,
    password: input.password,
    partner_id: partnerId,
  };
  if (portalGroupId) {
    vals.groups_id = [[6, 0, [portalGroupId]]];
  }

  let uid: number;
  try {
    uid = await odooCreate("res.users", vals);
  } catch (error) {
    if (portalGroupId && error instanceof OdooError) {
      const fallback = { ...vals };
      delete fallback.groups_id;
      fallback.group_ids = [[6, 0, [portalGroupId]]];
      uid = await odooCreate("res.users", fallback);
    } else {
      throw error;
    }
  }

  return { uid, partnerId };
}

export async function updateOdooPartner(
  partnerId: number,
  vals: OdooParams,
) {
  return odooWrite("res.partner", [partnerId], vals);
}

export { configOrThrow as getOdooClientConfig };
