// Shared helpers for the Logto experiment (local OSS 1.47.0; Management API through the machine-to-machine app).
export const LOGTO = "http://localhost:3101";
let cached: { token: string; exp: number } | null = null;
export async function mgmtToken(): Promise<string> {
  if (cached && cached.exp > Date.now() + 5000) return cached.token;
  const r = await fetch(`${LOGTO}/oidc/token`, { method: "POST",
    body: new URLSearchParams({ grant_type: "client_credentials", resource: "https://default.logto.app/api", scope: "all",
      client_id: process.env.LOGTO_M2M_ID!, client_secret: process.env.LOGTO_M2M_SECRET! }) });
  const j: any = await r.json();
  if (!j.access_token) throw new Error(`m2m token: ${r.status} ${j.error ?? ""}`);
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return j.access_token;
}
export async function mgmt(path: string, init: RequestInit = {}): Promise<{ status: number; body: any }> {
  const r = await fetch(`${LOGTO}/api${path}`, { ...init, headers: { authorization: `Bearer ${await mgmtToken()}`, "content-type": "application/json", ...(init.headers ?? {}) } });
  const text = await r.text();
  let body: any = text;
  try { body = text ? JSON.parse(text) : null; } catch { /* plain text */ }
  return { status: r.status, body };
}
