// Creates foundation-spikes/.env with random local-only credentials (never committed; .gitignore covers .env).
// Never overwrites an existing value: an existing file only gets the keys it is missing. Values are never printed.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const path = new URL("./.env", import.meta.url);
const secret = () => randomBytes(24).toString("base64url");
const wanted = {
  SPIKE_PG_USER: () => "spike",
  SPIKE_PG_PASSWORD: secret,
  SPIKE_PG_HOST: () => "127.0.0.1",
  SPIKE_PG_PORT: () => "5434",
  KEYCLOAK_ADMIN_PASSWORD: secret,
  KEYCLOAK_DB_PASSWORD: secret,
  LOGTO_DB_PASSWORD: secret,
  BETTER_AUTH_SECRET: secret,
};
const current = existsSync(path) ? readFileSync(path, "utf8") : "";
const have = new Set(current.split(/\r?\n/).map((l) => l.split("=")[0]));
const missing = Object.entries(wanted).filter(([k]) => !have.has(k));
const prefix = current && !current.endsWith("\n") ? "\n" : "";
writeFileSync(path, current + prefix + missing.map(([k, f]) => `${k}=${f()}\n`).join(""), { mode: 0o600 });
console.log(missing.length ? `added ${missing.map(([k]) => k).join(", ")} (values not printed)` : ".env complete; nothing changed");
