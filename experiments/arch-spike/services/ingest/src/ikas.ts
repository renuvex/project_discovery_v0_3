// ikas Admin API v2 için salt okunur istemci (mimari deneme).
// Kurallar: sır hiçbir yere yazdırılmaz; yalnız sorgu (query) gönderilir; tutarlar kayıpsız okunur.
import { parse as losslessParse } from "lossless-json";

const TOKEN_URL = "https://api.myikas.com/api/admin/oauth/token";
const GRAPHQL_URL = "https://api.myikas.com/api/v2/admin/graphql";

// ikas yayımlanan sınır: 10 saniyede 50 istek. Güvenli tarafta kalmak için istekler arası en az 250 ms.
const MIN_INTERVAL_MS = 250;
let lastRequestAt = 0;
let cachedToken: { value: string; expiresAt: number } | null = null;

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Ortam değişkeni eksik: ${name}`);
  return v;
}

async function pace(): Promise<void> {
  const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();
}

export async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.value;
  await pace();
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: requireEnv("IKAS_CLIENT_ID"),
    client_secret: requireEnv("IKAS_CLIENT_SECRET"),
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    // Yanıt gövdesi yazdırılmaz; yalnız durum kodu.
    throw new Error(`Token alınamadı: HTTP ${res.status}`);
  }
  const json = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!json.access_token) throw new Error("Token yanıtında access_token yok");
  cachedToken = { value: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000 };
  return cachedToken.value;
}

export type GqlResult = { data?: any; errors?: Array<{ message: string }>; rawText: string };

// Yalnız okuma: mutation içeren istek reddedilir.
export async function gql(query: string, variables: Record<string, unknown> = {}): Promise<GqlResult> {
  if (/^\s*mutation\b/i.test(query) || /\bmutation\s*[{(]/i.test(query)) {
    throw new Error("Mimari deneme yalnız okuma yapar; mutation gönderilemez.");
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const token = await getToken();
    await pace();
    const res = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ query, variables }),
    });
    if (res.status === 429) {
      const retryAfter = Number(res.headers.get("retry-after")) || 2 ** attempt;
      await new Promise((r) => setTimeout(r, retryAfter * 1000));
      continue;
    }
    const rawText = await res.text();
    if (!res.ok) throw new Error(`GraphQL isteği başarısız: HTTP ${res.status}`);
    // Sayılar kayıpsız okunur (LosslessNumber); para hiçbir zaman JS number'a dönmez.
    const parsed = losslessParse(rawText) as { data?: any; errors?: Array<{ message: string }> };
    return { ...parsed, rawText };
  }
  throw new Error("GraphQL isteği 429 nedeniyle 5 denemede başarısız oldu");
}

// Tip adını sarmalayıcılardan (NON_NULL, LIST) arındırarak yazdırır.
export function typeLabel(t: any): string {
  if (!t) return "?";
  if (t.kind === "NON_NULL") return `${typeLabel(t.ofType)}!`;
  if (t.kind === "LIST") return `[${typeLabel(t.ofType)}]`;
  return t.name;
}

export function baseTypeName(t: any): string {
  while (t && (t.kind === "NON_NULL" || t.kind === "LIST")) t = t.ofType;
  return t?.name;
}

export const TYPE_REF = `kind name ofType { kind name ofType { kind name ofType { kind name } } }`;
