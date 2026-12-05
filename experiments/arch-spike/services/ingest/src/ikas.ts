// ikas Admin API v2 için salt okunur istemci (mimari deneme).
// Kurallar: sır hiçbir yere yazdırılmaz; yalnız sorgu (query) gönderilir; tutarlar kayıpsız okunur.
// Dayanıklılık: her istekte zaman aşımı; ağ hatası, 408/425/429/5xx için üstel bekleme + jitter (Retry-After önceliklidir);
// 401'de token bir kez yenilenir; 400/403 ve diğer kalıcı hatalar tekrar denenmez. Hata mesajlarına yanıt gövdesi yazılmaz.
// Adresler ve süreler ortamdan değiştirilebilir (sahte sunucu ve testler için); varsayılanlar gerçek ikas'tır.
import { parse as losslessParse } from "lossless-json";

const TOKEN_URL = process.env.IKAS_TOKEN_URL || "https://api.myikas.com/api/admin/oauth/token";
const GRAPHQL_URL = process.env.IKAS_GRAPHQL_URL || "https://api.myikas.com/api/v2/admin/graphql";
const TIMEOUT_MS = Number(process.env.IKAS_TIMEOUT_MS) || 30_000;
const BACKOFF_BASE_MS = Number(process.env.IKAS_BACKOFF_BASE_MS) || 1_000;
const MAX_BACKOFF_MS = 60_000;
const MAX_ATTEMPTS = 6;
// Tek yanıt için üst sınır (bellek koruması). Sayfa başına 50 kayıtta gerçek yanıtlar bunun çok altındadır.
const MAX_RESPONSE_BYTES = Number(process.env.IKAS_MAX_RESPONSE_BYTES) || 20 * 1024 * 1024;
const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

// ikas yayımlanan sınır: 10 saniyede 50 istek. Güvenli tarafta kalmak için istekler arası en az 250 ms.
// Not: bu sınır süreç içidir; aynı mağazaya paralel çalışan iki süreç sınırı birlikte aşabilir.
const MIN_INTERVAL_MS = Number(process.env.IKAS_MIN_INTERVAL_MS) || 250;
let lastRequestAt = 0;
let cachedToken: { value: string; expiresAt: number } | null = null;

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Ortam değişkeni eksik: ${name}`);
  return v;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function pace(): Promise<void> {
  const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();
}

// Tam jitter: 0 ile üstel tavan arasında rastgele bekleme (eşzamanlı tekrarların aynı anda çarpmasını önler).
function backoffMs(attempt: number): number {
  return Math.round(Math.random() * Math.min(MAX_BACKOFF_MS, BACKOFF_BASE_MS * 2 ** attempt));
}

// Retry-After saniye ya da HTTP tarihi olabilir (RFC 9110 §10.2.3). Kesilmez: üst sınırı aşan istek çağıran tarafta ele alınır.
function retryAfterMs(header: string | null): number | null {
  if (!header) return null;
  const secs = Number(header);
  const ms = Number.isFinite(secs) ? secs * 1000 : Date.parse(header) - Date.now();
  return Number.isFinite(ms) ? Math.max(ms, 0) : null;
}

// Ağ hatasının yalnız türünü ve kodunu verir (adres, gövde, sır içermez).
function errKind(e: unknown): string {
  const err = e as { name?: string; cause?: { code?: string } };
  return [err?.name, err?.cause?.code].filter(Boolean).join("/") || "bilinmeyen";
}

type Attempt = { res: Response; text: string; receivedAt: Date };
class ResponseTooLarge extends Error {}

// Gövdeyi parça parça okur ve BAYT sayar (sıkıştırma açılmış hâliyle): Content-Length olmasa veya yanlış olsa bile
// sınır aşılınca okuma kesilir; bütün yanıt belleğe alınmadan durulur. (JS metin uzunluğu bayt değildir.)
async function readLimited(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_RESPONSE_BYTES) {
      await reader.cancel();
      throw new ResponseTooLarge();
    }
    chunks.push(value);
  }
  return new TextDecoder("utf-8").decode(Buffer.concat(chunks));
}

// Sağlayıcı hata mesajını loga/çıktıya yazmadan önce olası kişisel/hassas değerleri maskeler (e-posta, uzun numara).
export function sanitizeMessage(m: string): string {
  return m
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "<e-posta>")
    .replace(/\+?\d[\d\s-]{6,}\d/g, "<numara>")
    .slice(0, 300);
}

// Tek bir isteği zaman aşımı ve tekrar politikasıyla yürütür. 401 çağırana bırakılır.
async function send(label: string, url: string, init: () => Promise<RequestInit>): Promise<Attempt> {
  for (let attempt = 0; ; attempt++) {
    const last = attempt + 1 >= MAX_ATTEMPTS;
    await pace();
    let res: Response, text: string, receivedAt: Date;
    try {
      res = await fetch(url, { ...(await init()), signal: AbortSignal.timeout(TIMEOUT_MS) });
      // Yanıtın alındığı an (başlıklar geldi): verinin kaynaktan görüldüğü an budur; veritabanına yazma anı değildir.
      receivedAt = new Date();
      if (Number(res.headers.get("content-length")) > MAX_RESPONSE_BYTES) {
        await res.body?.cancel();
        throw new ResponseTooLarge();
      }
      text = await readLimited(res);
    } catch (e) {
      if (e instanceof ResponseTooLarge) throw new Error(`${label}: yanıt ${MAX_RESPONSE_BYTES} bayt sınırını aşıyor; sayfa boyutu küçültülmeli`);
      if (last) throw new Error(`${label}: ağ hatası veya zaman aşımı, ${MAX_ATTEMPTS} denemede başarısız (${errKind(e)})`);
      await sleep(backoffMs(attempt));
      continue;
    }
    if (RETRYABLE_STATUS.has(res.status)) {
      if (last) throw new Error(`${label}: HTTP ${res.status}, ${MAX_ATTEMPTS} denemede başarısız`);
      const ra = retryAfterMs(res.headers.get("retry-after"));
      // Sağlayıcı uzun bekleme isterse erken denemek yeni 429 üretir; iş burada durur, daha sonra ertelenerek yeniden çalışır.
      if (ra !== null && ra > MAX_BACKOFF_MS) {
        throw new Error(`${label}: sağlayıcı ${Math.ceil(ra / 1000)} sn beklenmesini istedi (HTTP ${res.status}); iş ertelenmeli`);
      }
      await sleep(ra ?? backoffMs(attempt));
      continue;
    }
    return { res, text, receivedAt };
  }
}

export async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.value;
  const { res, text } = await send("Token isteği", TOKEN_URL, async () => ({
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: requireEnv("IKAS_CLIENT_ID"),
      client_secret: requireEnv("IKAS_CLIENT_SECRET"),
    }),
  }));
  // Yanıt gövdesi yazdırılmaz; yalnız durum kodu.
  if (!res.ok) throw new Error(`Token alınamadı: HTTP ${res.status}`);
  let json: { access_token?: string; expires_in?: number };
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Token yanıtı JSON değil (HTTP ${res.status})`);
  }
  if (!json.access_token) throw new Error("Token yanıtında access_token yok");
  cachedToken = { value: json.access_token, expiresAt: Date.now() + (Number(json.expires_in) || 3600) * 1000 };
  return cachedToken.value;
}

export type GqlResult = { data?: any; errors?: Array<{ message: string }>; rawText: string; receivedAt: Date };

// Yalnız okuma: mutation/subscription içeren istek reddedilir. Bu, ikinci savunma hattıdır;
// asıl sınır ikas uygulamasına yalnız okuma izinlerinin verilmiş olmasıdır.
export async function gql(query: string, variables: Record<string, unknown> = {}): Promise<GqlResult> {
  if (/^\s*(mutation|subscription)\b/i.test(query) || /\b(mutation|subscription)(\s+\w+)?\s*[{(]/i.test(query)) {
    throw new Error("Mimari deneme yalnız okuma yapar; mutation/subscription gönderilemez.");
  }
  let refreshed = false;
  for (;;) {
    const token = await getToken();
    const { res, text, receivedAt } = await send("GraphQL isteği", GRAPHQL_URL, async () => ({
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ query, variables }),
    }));
    if (res.status === 401 && !refreshed) {
      // Token süresinden önce geçersizleşmiş olabilir: bir kez yenile. İkinci 401 kalıcı hatadır.
      cachedToken = null;
      refreshed = true;
      continue;
    }
    if (!res.ok) {
      // GraphQL doğrulama hataları (ör. yanlış alan adı) 400 ile gelir; mesajları şema düzeyindedir, gövdenin geri kalanı yazılmaz.
      let detail = "";
      try {
        const j = JSON.parse(text) as { errors?: Array<{ message?: string }> };
        detail = sanitizeMessage((j.errors ?? []).map((e) => String(e.message ?? "")).join("; "));
      } catch { /* JSON değilse ayrıntı verilmez */ }
      throw new Error(`GraphQL isteği başarısız: HTTP ${res.status}${detail ? ` — ${detail}` : ""}`);
    }
    let parsed: unknown;
    try {
      // Sayılar kayıpsız okunur (LosslessNumber); para hiçbir zaman JS number'a dönmez.
      parsed = losslessParse(text);
    } catch {
      throw new Error(`GraphQL yanıtı JSON değil (HTTP ${res.status}, ${text.length} bayt)`);
    }
    if (!parsed || typeof parsed !== "object" || (!("data" in parsed) && !("errors" in parsed))) {
      throw new Error("GraphQL yanıtında data veya errors alanı yok");
    }
    return { ...(parsed as { data?: any; errors?: Array<{ message: string }> }), rawText: text, receivedAt };
  }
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
