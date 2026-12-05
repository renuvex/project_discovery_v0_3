// ikas istemcisinin hata davranışı: yerel sahte HTTP sunucusuyla (gerçek ikas'a istek gitmez).
// Çalıştırma: node --test test/ikas-client.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { LosslessNumber } from "lossless-json";

type Reply = { status: number; body?: string; headers?: Record<string, string>; hangMs?: number; chunks?: number };
let gqlQueue: Reply[] = [];
let tokenCalls = 0, gqlCalls = 0;
let server: Server;
let gql: typeof import("../src/ikas.ts").gql;

const ok = (data: string): Reply => ({ status: 200, body: `{"data":${data}}` });

before(async () => {
  server = createServer((req, res) => {
    req.resume();
    req.on("end", () => {
      if (req.url === "/token") {
        tokenCalls++;
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ access_token: `t${tokenCalls}`, expires_in: 3600 }));
        return;
      }
      gqlCalls++;
      const r = gqlQueue.shift() ?? { status: 500 };
      const send = () => {
        if (res.writableEnded) return;
        if (r.chunks) { // Content-Length olmadan parça parça büyük gövde
          res.writeHead(r.status, { "content-type": "application/json" });
          const piece = "x".repeat(100_000);
          let i = 0;
          const push = () => { if (i++ < r.chunks! && !res.destroyed) { res.write(piece); setImmediate(push); } else res.end(); };
          push();
          return;
        }
        res.writeHead(r.status, r.headers); res.end(r.body ?? "");
      };
      if (r.hangMs) setTimeout(send, r.hangMs); else send();
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  const { port } = server.address() as { port: number };
  Object.assign(process.env, {
    IKAS_TOKEN_URL: `http://127.0.0.1:${port}/token`,
    IKAS_GRAPHQL_URL: `http://127.0.0.1:${port}/graphql`,
    IKAS_CLIENT_ID: "test-id", IKAS_CLIENT_SECRET: "test-secret",
    IKAS_TIMEOUT_MS: "300", IKAS_BACKOFF_BASE_MS: "10", IKAS_MIN_INTERVAL_MS: "1", IKAS_MAX_RESPONSE_BYTES: "2000000",
  });
  ({ gql } = await import("../src/ikas.ts"));
});
after(() => { server.closeAllConnections(); server.close(); });

const reset = (q: Reply[]) => { gqlQueue = q; gqlCalls = 0; };

test("5xx tekrar denenir ve sonra başarılı olur", async () => {
  reset([{ status: 503 }, { status: 502 }, ok(`{"x":1}`)]);
  const r = await gql(`{ x }`);
  assert.equal(gqlCalls, 3);
  assert.equal((r.data.x as LosslessNumber).value, "1");
});

test("429 Retry-After saniye değerine uyar", async () => {
  reset([{ status: 429, headers: { "retry-after": "1" } }, ok(`{"x":2}`)]);
  const t0 = Date.now();
  await gql(`{ x }`);
  assert.ok(Date.now() - t0 >= 950, "Retry-After beklenmedi");
  assert.equal(gqlCalls, 2);
});

test("401'de token bir kez yenilenir", async () => {
  const before = tokenCalls;
  reset([{ status: 401 }, ok(`{"x":3}`)]);
  await gql(`{ x }`);
  assert.equal(tokenCalls, before + 1);
  assert.equal(gqlCalls, 2);
});

test("art arda iki 401 kalıcı hatadır", async () => {
  reset([{ status: 401 }, { status: 401 }, ok(`{"x":0}`)]);
  await assert.rejects(gql(`{ x }`), /HTTP 401/);
  assert.equal(gqlCalls, 2);
});

test("yanıt vermeyen istek zaman aşımına uğrar ve tekrar denenir", async () => {
  reset([{ status: 200, body: `{"data":{}}`, hangMs: 2000 }, ok(`{"x":4}`)]);
  const r = await gql(`{ x }`);
  assert.equal((r.data.x as LosslessNumber).value, "4");
  assert.equal(gqlCalls, 2);
});

test("403 tekrar denenmez", async () => {
  reset([{ status: 403 }, ok(`{}`)]);
  await assert.rejects(gql(`{ x }`), /HTTP 403/);
  assert.equal(gqlCalls, 1);
});

test("sürekli 5xx sınırlı denemeden sonra durur", async () => {
  reset(Array.from({ length: 10 }, () => ({ status: 500 })));
  await assert.rejects(gql(`{ x }`), /HTTP 500, 6 denemede/);
  assert.equal(gqlCalls, 6);
});

test("JSON olmayan yanıt gövdesi hataya yazılmaz", async () => {
  reset([{ status: 200, body: "<html>bakim gizli-icerik</html>" }]);
  await assert.rejects(gql(`{ x }`), (e: Error) => /JSON değil/.test(e.message) && !e.message.includes("gizli-icerik"));
});

test("mutation ve subscription ağa çıkmadan reddedilir; benzer alan adı reddedilmez", async () => {
  reset([ok(`{"subscriptionStatus":null}`)]);
  await assert.rejects(gql(`mutation { deleteOrder(id:"1") }`), /mutation/);
  await assert.rejects(gql(`mutation Foo($id:ID!) { a(id:$id) }`), /mutation/);
  await assert.rejects(gql(`subscription { orders }`), /subscription/);
  assert.equal(gqlCalls, 0);
  await gql(`{ subscriptionStatus { id } }`);
  assert.equal(gqlCalls, 1);
});

test("tutarlar ve büyük tam sayılar kayıpsız okunur", async () => {
  reset([ok(`{"a":1495.1999999999998,"b":12345678901234567890,"c":-0.0,"d":1e-7,"e":0.1}`)]);
  const { data } = await gql(`{ x }`);
  assert.deepEqual(
    ["a", "b", "c", "d", "e"].map((k) => (data[k] as LosslessNumber).value),
    ["1495.1999999999998", "12345678901234567890", "-0.0", "1e-7", "0.1"],
  );
});

test("400 GraphQL doğrulama hatasının mesajı gösterilir", async () => {
  reset([{ status: 400, body: `{"errors":[{"message":"Cannot query field \\"x\\" on type \\"Query\\"."}]}` }]);
  await assert.rejects(gql(`{ x }`), /HTTP 400 — Cannot query field/);
});

test("uzun Retry-After beklenmez, iş ertelenmek üzere durur", async () => {
  reset([{ status: 429, headers: { "retry-after": "120" } }, ok(`{"x":1}`)]);
  const t0 = Date.now();
  await assert.rejects(gql(`{ x }`), /120 sn beklenmesini istedi/);
  assert.ok(Date.now() - t0 < 1000);
  assert.equal(gqlCalls, 1);
});

test("sınırı aşan yanıt reddedilir", async () => {
  reset([ok(`{"x":"${"a".repeat(2_100_000)}"}`)]);
  await assert.rejects(gql(`{ x }`), /bayt sınırını aşıyor/);
});

test("Content-Length olmadan parça parça gelen büyük gövde bayt sınırında kesilir", async () => {
  reset([{ status: 200, chunks: 200 }]); // ~20 MB; sınır testte 2 MB
  await assert.rejects(gql(`{ x }`), /bayt sınırını aşıyor/);
});

test("çok baytlı karakterler bayt olarak sayılır", async () => {
  reset([ok(`{"x":"${"ğ".repeat(1_100_000)}"}`)]); // 1,1 M karakter ama ~2,2 MB
  await assert.rejects(gql(`{ x }`), /bayt sınırını aşıyor/);
});

test("hata mesajındaki e-posta ve uzun numaralar maskelenir", async () => {
  reset([{ status: 400, body: `{"errors":[{"message":"Customer ali.veli@example.com phone 0532 123 45 67 not found"}]}` }]);
  await assert.rejects(gql(`{ x }`), (e: Error) => !/example\.com|0532/.test(e.message) && /<e-posta>/.test(e.message) && /<numara>/.test(e.message));
});
