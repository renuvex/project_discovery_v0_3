// One-time local setup of the Logto experiment (approved 15.12.2026: console and machine-to-machine app, local only).
// 1. Creates the first console admin through the browser (random password, appended to ../.env, never printed).
// 2. Captures the console's own Management API token from its network traffic and uses it to create a
//    machine-to-machine app with the "Logto Management API access" role.
// 3. Appends LOGTO_M2M_ID / LOGTO_M2M_SECRET to ../.env (values not printed).
// Run: node --env-file=../.env logto-setup.mjs
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { chromium } from "playwright-core";

const envPath = new URL("../.env", import.meta.url);
const has = (k) => readFileSync(envPath, "utf8").split(/\r?\n/).some((l) => l.startsWith(`${k}=`));
const repair = process.argv.includes("--repair"); // re-reads the active secret of the existing app
if (has("LOGTO_M2M_ID") && !repair) { console.log("already set up"); process.exit(0); }

const adminUser = "spikeadmin"; // letters, digits and underscore only
const adminPassword = process.env.LOGTO_ADMIN_PASSWORD ?? randomBytes(18).toString("base64url");
if (!process.env.LOGTO_ADMIN_PASSWORD) appendFileSync(envPath, `LOGTO_ADMIN_PASSWORD=${adminPassword}\n`);

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--host-resolver-rules=MAP localhost 127.0.0.1"] });
const page = await (await browser.newContext({ locale: "en-US" })).newPage();
let token = null;
page.on("request", (r) => {
  const auth = r.headers()["authorization"];
  if (!token && auth?.startsWith("Bearer ") && r.url().startsWith("http://localhost:3101/api/")) token = auth.slice(7);
});
const show = async (label) => console.log(`[${label}] ${page.url()} | ${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 160)}`);
try {
  await page.goto("http://localhost:3102/console");
  await page.waitForLoadState("networkidle");
  if (await page.getByRole("button", { name: "Create account" }).count()) {
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL(/register/, { timeout: 15000 });
    await page.waitForSelector("input", { timeout: 15000 });
    await show("sign-up");
    await page.fill("input[name=identifier], input[name=username]", adminUser);
    await page.getByRole("button", { name: /create account|continue|next/i }).first().click();
    await page.waitForTimeout(1500);
    await show("password");
    const pw = page.locator("input[type=password]");
    for (let i = 0; i < await pw.count(); i++) await pw.nth(i).fill(adminPassword);
    await page.getByRole("button", { name: /save|continue|create|next/i }).first().click();
  } else {
    await page.fill("input[name=identifier], input[name=username]", adminUser);
    await page.fill("input[type=password]", adminPassword);
    await page.getByRole("button", { name: /sign in|continue/i }).first().click();
  }
  for (let i = 0; i < 40 && !token; i++) await page.waitForTimeout(500);
  await show("after");
  if (!token) throw new Error("no console token captured");
  const api = async (path, init = {}) => {
    const r = await fetch(`http://localhost:3101/api${path}`, { ...init, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" } });
    const text = await r.text();
    if (!r.ok) throw new Error(`${init.method ?? "GET"} ${path}: ${r.status} ${text.slice(0, 200)}`);
    try { return text ? JSON.parse(text) : null; } catch { return text; } // some endpoints answer 201 "Created"
  };
  let app = (await api("/applications")).find((a) => a.name === "spike-m2m");
  if (!app) {
    app = await api("/applications", { method: "POST", body: JSON.stringify({ name: "spike-m2m", type: "MachineToMachine" }) });
    const roles = await api("/roles?type=MachineToMachine");
    const role = roles.find((r) => /Management API access/i.test(r.name));
    if (!role) throw new Error(`no management role: ${roles.map((r) => r.name).join(",")}`);
    await api(`/roles/${role.id}/applications`, { method: "POST", body: JSON.stringify({ applicationIds: [app.id] }) });
  }
  // Observed with 1.47.0: the "secret" field of the create response is a legacy value that the token endpoint does not
  // accept; the active secret is listed under /applications/{id}/secrets.
  const secrets = await api(`/applications/${app.id}/secrets`);
  const secret = secrets.find((x) => !x.expiresAt || x.expiresAt > Date.now())?.value;
  if (!secret) throw new Error("no active application secret");
  const kept = readFileSync(envPath, "utf8").split(/\r?\n/).filter((l) => l && !/^LOGTO_M2M_(ID|SECRET)=/.test(l));
  writeFileSync(envPath, [...kept, `LOGTO_M2M_ID=${app.id}`, `LOGTO_M2M_SECRET=${secret}`, ""].join("\n"));
  console.log("machine-to-machine app ready; id and active secret saved in .env (not printed)");
} finally {
  await browser.close();
}
