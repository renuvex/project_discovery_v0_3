// The mandatory Keycloak configuration of the integrated experiment, as code (not product code). Keycloak's defaults
// failed K5 (recovery adds a second factor without the old one), K7a (social sign-in skips our second factor) and K4
// (self-service removal of the last authenticator), so a realm is only acceptable after hardenRealm().
// Only documented REST configuration is used: no fork, no server-side extension.
import { admin, adminJson } from "../test/kc-lib.ts";

/** Assurance classes of D-037/ADR ("G1".."G3") mapped to Keycloak's levels of authentication. */
export const ACR = { g1: 1, g2: 2, g3: 3 } as const;
export const levelOf = (acr: unknown): number => (typeof acr === "string" && Object.hasOwn(ACR, acr) ? ACR[acr as keyof typeof ACR] : 0);

/** Value in the token claim "amr" for a password entered at most so many seconds before the token was issued. */
export const PASSWORD_METHOD = "pwd", PASSWORD_METHOD_SECONDS = 300;

/** User events our service needs (session and credential lifecycle, notifications). */
export const EVENT_TYPES = ["LOGIN", "LOGOUT", "UPDATE_CREDENTIAL", "REMOVE_CREDENTIAL", "RESET_PASSWORD",
  "FEDERATED_IDENTITY_LINK", "REMOVE_FEDERATED_IDENTITY", "UPDATE_EMAIL", "USER_DISABLED_BY_PERMANENT_LOCKOUT", "USER_DISABLED_BY_TEMPORARY_LOCKOUT"];

const enc = encodeURIComponent;
const executions = (realm: string, flow: string) => adminJson<any[]>(`/${realm}/authentication/flows/${enc(flow)}/executions`);

async function addExecution(realm: string, flow: string, provider: string, requirement: string, config?: Record<string, string>) {
  const r = await admin(`/${realm}/authentication/flows/${enc(flow)}/executions/execution`, { method: "POST", body: JSON.stringify({ provider }) });
  if (r.status !== 201) throw new Error(`execution ${provider}: ${r.status} ${await r.text()}`);
  const id = r.headers.get("location")!.split("/").pop()!;
  const e = (await executions(realm, flow)).find((x) => x.id === id);
  await adminJson(`/${realm}/authentication/flows/${enc(flow)}/executions`, { method: "PUT", body: JSON.stringify({ ...e, requirement }) });
  if (config) await adminJson(`/${realm}/authentication/executions/${id}/config`, { method: "POST", body: JSON.stringify({ alias: `${flow}-${provider}`, config }) });
}
async function addSubflow(realm: string, parent: string, alias: string, requirement: string) {
  await adminJson(`/${realm}/authentication/flows/${enc(parent)}/executions/flow`, { method: "POST", body: JSON.stringify({ alias, type: "basic-flow", provider: "registration-page-form" }) });
  const e = (await executions(realm, parent)).find((x) => x.displayName === alias);
  await adminJson(`/${realm}/authentication/flows/${enc(parent)}/executions`, { method: "PUT", body: JSON.stringify({ ...e, requirement }) });
}

/** Browser flow with levels: g1 password, g2 + TOTP or passkey (UV) or recovery code, g3 passkey (UV) only. */
export async function levelledBrowserFlow(realm: string, maxAge: { g2: number; g3: number }): Promise<void> {
  const top = "g-browser";
  await adminJson(`/${realm}/authentication/flows`, { method: "POST", body: JSON.stringify({ alias: top, providerId: "basic-flow", topLevel: true, builtIn: false }) });
  await addExecution(realm, top, "auth-cookie", "ALTERNATIVE");
  await addExecution(realm, top, "identity-provider-redirector", "ALTERNATIVE");
  await addSubflow(realm, top, "g-levels", "ALTERNATIVE");
  await addSubflow(realm, "g-levels", "g-level-1", "CONDITIONAL");
  await addExecution(realm, "g-level-1", "conditional-level-of-authentication", "REQUIRED", { "loa-condition-level": "1", "loa-max-age": "36000" });
  // "amr" then contains "pwd" for 5 minutes after the password was really entered (not after a sign-in through a provider).
  await addExecution(realm, "g-level-1", "auth-username-password-form", "REQUIRED", { "default.reference.value": PASSWORD_METHOD, "default.reference.maxAge": String(PASSWORD_METHOD_SECONDS) });
  await addSubflow(realm, "g-levels", "g-level-2", "CONDITIONAL");
  await addExecution(realm, "g-level-2", "conditional-level-of-authentication", "REQUIRED", { "loa-condition-level": "2", "loa-max-age": String(maxAge.g2) });
  await addSubflow(realm, "g-level-2", "g-second-factor", "REQUIRED");
  await addExecution(realm, "g-second-factor", "auth-otp-form", "ALTERNATIVE");
  await addExecution(realm, "g-second-factor", "webauthn-authenticator-passwordless", "ALTERNATIVE");
  await addSubflow(realm, "g-levels", "g-level-3", "CONDITIONAL");
  await addExecution(realm, "g-level-3", "conditional-level-of-authentication", "REQUIRED", { "loa-condition-level": "3", "loa-max-age": String(maxAge.g3) });
  await addExecution(realm, "g-level-3", "webauthn-authenticator-passwordless", "REQUIRED");
  await adminJson(`/${realm}`, { method: "PUT", body: JSON.stringify({ browserFlow: top, attributes: { ...(await adminJson(`/${realm}`)).attributes, "acr.loa.map": JSON.stringify(ACR) } }) });
}

/** Reset flow: the existing OTP is asked before the password form, "Reset OTP" is off, a new sign-in is forced after. */
export async function safeResetFlow(realm: string): Promise<void> {
  const name = "g-reset", sub = `${name} Reset - Conditional OTP`;
  await adminJson(`/${realm}/authentication/flows/${enc("reset credentials")}/copy`, { method: "POST", body: JSON.stringify({ newName: name }) });
  await adminJson(`/${realm}/authentication/flows/${enc(sub)}/executions/execution`, { method: "POST", body: JSON.stringify({ provider: "auth-otp-form" }) });
  const ex = await executions(realm, name);
  const put = (e: any) => adminJson(`/${realm}/authentication/flows/${name}/executions`, { method: "PUT", body: JSON.stringify(e) });
  for (const e of ex) {
    if (e.providerId === "reset-otp") await put({ ...e, requirement: "DISABLED" });
    if (e.providerId === "auth-otp-form") await put({ ...e, requirement: "REQUIRED" });
  }
  const email = ex.find((e) => e.providerId === "reset-credential-email");
  const cfg = { alias: "g-force-login", config: { "force-login": "true" } };
  if (email.authenticationConfig) await adminJson(`/${realm}/authentication/config/${email.authenticationConfig}`, { method: "PUT", body: JSON.stringify({ id: email.authenticationConfig, ...cfg }) });
  else await adminJson(`/${realm}/authentication/executions/${email.id}/config`, { method: "POST", body: JSON.stringify(cfg) });
  const otpFlow = ex.find((e) => e.authenticationFlow && /Conditional OTP/.test(e.displayName));
  await adminJson(`/${realm}/authentication/executions/${otpFlow.id}/raise-priority`, { method: "POST" });
  await adminJson(`/${realm}`, { method: "PUT", body: JSON.stringify({ resetPasswordAllowed: true, resetCredentialsFlow: name }) });
}

/** First broker login: an existing account is never linked from an e-mail link; linking is only for a signed-in user. */
export async function safeFirstBrokerFlow(realm: string): Promise<string> {
  const name = "g-first-broker";
  await adminJson(`/${realm}/authentication/flows/${enc("first broker login")}/copy`, { method: "POST", body: JSON.stringify({ newName: name }) });
  for (const e of await executions(realm, name)) {
    // "Handle Existing Account" contains confirm-link, verify-by-email and re-authentication: switched off as a whole.
    if (e.authenticationFlow && /Handle Existing Account/.test(e.displayName)) await adminJson(`/${realm}/authentication/flows/${name}/executions`, { method: "PUT", body: JSON.stringify({ ...e, requirement: "DISABLED" }) });
  }
  return name;
}

/** Second factor after every identity-provider sign-in (social sign-in is not MFA). The level condition makes Keycloak
 * report g2 only after the factor was checked; without it such a sign-in reports g1 even when the OTP was given. */
export async function postBrokerFlow(realm: string): Promise<string> {
  const name = "g-post-broker";
  await adminJson(`/${realm}/authentication/flows`, { method: "POST", body: JSON.stringify({ alias: name, providerId: "basic-flow", topLevel: true, builtIn: false }) });
  await addSubflow(realm, name, "g-pb-level-2", "CONDITIONAL");
  await addExecution(realm, "g-pb-level-2", "conditional-level-of-authentication", "REQUIRED", { "loa-condition-level": "2", "loa-max-age": "0" });
  await addSubflow(realm, "g-pb-level-2", "g-pb-factor", "REQUIRED");
  await addExecution(realm, "g-pb-factor", "auth-otp-form", "ALTERNATIVE");
  await addExecution(realm, "g-pb-factor", "webauthn-authenticator-passwordless", "ALTERNATIVE");
  return name;
}

/** Puts the authentication methods of a sign-in into every token ("acr" is a default scope of all clients), and the provider if
 * one was used. Keycloak collects the methods per browser flow, not per person: somebody can enter the password of one account
 * and then change to another account through a provider (measured). "pwd" therefore counts only without a provider. */
export async function authenticationMethods(realm: string): Promise<void> {
  const scope = (await adminJson<any[]>(`/${realm}/client-scopes`)).find((x) => x.name === "acr"), everywhere = { "id.token.claim": "true", "access.token.claim": "true", "introspection.token.claim": "true" };
  await adminJson(`/${realm}/client-scopes/${scope.id}/protocol-mappers/models`, { method: "POST", body: JSON.stringify({ name: "amr", protocol: "openid-connect", protocolMapper: "oidc-amr-mapper", config: everywhere }) });
  await adminJson(`/${realm}/client-scopes/${scope.id}/protocol-mappers/models`, { method: "POST", body: JSON.stringify({ name: "identity provider", protocol: "openid-connect", protocolMapper: "oidc-usersessionmodel-note-mapper",
    config: { ...everywhere, "user.session.note": "identity_provider", "claim.name": "identity_provider", "jsonType.label": "String" } }) });
}

/** Users may start linking (manage-account-links) but may not use the account API/console to change or delete credentials. */
export async function restrictSelfService(realm: string): Promise<void> {
  const account = (await adminJson<any[]>(`/${realm}/clients?clientId=account`))[0];
  const roles = await adminJson<any[]>(`/${realm}/clients/${account.id}/roles`);
  const def = (await adminJson(`/${realm}`)).defaultRole;
  const pick = (n: string) => roles.filter((r) => r.name === n);
  await adminJson(`/${realm}/roles-by-id/${def.id}/composites`, { method: "DELETE", body: JSON.stringify([...pick("manage-account"), ...pick("view-profile"), ...pick("delete-account")]) });
  await adminJson(`/${realm}/roles-by-id/${def.id}/composites`, { method: "POST", body: JSON.stringify(pick("manage-account-links")) });
  // Offline tokens outlive every session and are not ended by a recovery: nobody gets them by default.
  const offline = (await adminJson<any[]>(`/${realm}/roles-by-id/${def.id}/composites`)).filter((r) => !r.clientRole && r.name === "offline_access");
  if (offline.length) await adminJson(`/${realm}/roles-by-id/${def.id}/composites`, { method: "DELETE", body: JSON.stringify(offline) });
  // Keycloak's own clients have no minimum level, so a password alone could start an initiated action through them.
  for (const id of ["account", "account-console", "security-admin-console", "admin-cli"]) {
    const c = (await adminJson<any[]>(`/${realm}/clients?clientId=${id}`))[0];
    if (c) await adminJson(`/${realm}/clients/${c.id}`, { method: "PUT", body: JSON.stringify({ ...c, standardFlowEnabled: false, implicitFlowEnabled: false, directAccessGrantsEnabled: false, ...(id === "account-console" ? { enabled: false } : {}) }) });
  }
  // Off: removal of a credential or of the account by the person (goes through our service only) and enrolment of types
  // that this browser flow does not use.
  for (const alias of ["delete_credential", "delete_account", "webauthn-register", "CONFIGURE_RECOVERY_AUTHN_CODES"]) {
    const r = await admin(`/${realm}/authentication/required-actions/${alias}`);
    if (r.status === 200) await adminJson(`/${realm}/authentication/required-actions/${alias}`, { method: "PUT", body: JSON.stringify({ ...(await r.json() as any), enabled: false }) });
  }
  // Initiated actions: authentication at most `max_auth_age` seconds old.
  for (const alias of ["CONFIGURE_TOTP", "webauthn-register-passwordless", "UPDATE_PASSWORD", "idp_link"]) {
    const r = await admin(`/${realm}/authentication/required-actions/${alias}`);
    if (r.status !== 200) continue;
    const a = await r.json() as any;
    await adminJson(`/${realm}/authentication/required-actions/${alias}`, { method: "PUT", body: JSON.stringify({ ...a, enabled: true, config: { ...(a.config ?? {}), max_auth_age: "300" } }) });
  }
}

/** The e-mail address (the recovery channel) can be changed by our service only, not through a profile form. */
export async function lockEmail(realm: string): Promise<void> {
  const profile = await adminJson(`/${realm}/users/profile`);
  for (const a of profile.attributes) if (a.name === "email") a.permissions = { view: ["admin", "user"], edit: ["admin"] };
  await adminJson(`/${realm}/users/profile`, { method: "PUT", body: JSON.stringify(profile) });
}

/** Service account of our identity component, limited to this realm and to what it calls. */
export async function identityServiceAccount(realm: string, clientId = "identity-sync"): Promise<{ clientId: string; secret: string }> {
  const r = await admin(`/${realm}/clients`, { method: "POST", body: JSON.stringify({ clientId, protocol: "openid-connect", publicClient: false,
    standardFlowEnabled: false, directAccessGrantsEnabled: false, serviceAccountsEnabled: true, fullScopeAllowed: false }) });
  const id = r.headers.get("location")!.split("/").pop()!;
  const user = await adminJson(`/${realm}/clients/${id}/service-account-user`);
  const mgmt = (await adminJson<any[]>(`/${realm}/clients?clientId=realm-management`))[0];
  const roles = (await adminJson<any[]>(`/${realm}/clients/${mgmt.id}/roles`)).filter((x) => ["view-users", "manage-users", "view-events"].includes(x.name));
  await adminJson(`/${realm}/users/${user.id}/role-mappings/clients/${mgmt.id}`, { method: "POST", body: JSON.stringify(roles) });
  await adminJson(`/${realm}/clients/${id}/scope-mappings/clients/${mgmt.id}`, { method: "POST", body: JSON.stringify(roles) });
  // Keycloak 26.8 accepts admin API calls only with this scope in the token (observed: 401 without it).
  const scope = (await adminJson<any[]>(`/${realm}/client-scopes`)).find((x) => x.name === "kc-admin-api");
  await adminJson(`/${realm}/clients/${id}/default-client-scopes/${scope.id}`, { method: "PUT" });
  return { clientId, secret: (await adminJson(`/${realm}/clients/${id}/client-secret`)).value };
}

export const REALM_SETTINGS = {
  passwordPolicy: "length(15) and maxLength(128) and notUsername(undefined) and notEmail(undefined) and passwordBlacklist(spike-leaked.txt)",
  bruteForceProtected: true, failureFactor: 5, permanentLockout: false, waitIncrementSeconds: 60,
  otpPolicyCodeReusable: false, duplicateEmailsAllowed: false, editUsernameAllowed: false, registrationAllowed: false,
  webAuthnPolicyPasswordlessRpId: "localhost", webAuthnPolicyPasswordlessRpEntityName: "spike",
  webAuthnPolicyPasswordlessUserVerificationRequirement: "required", webAuthnPolicyPasswordlessResidentKey: "required",
  webAuthnPolicyPasswordlessPasskeysEnabled: false, // see configurationProblems()
  revokeRefreshToken: true, refreshTokenMaxReuse: 0, ssoSessionIdleTimeout: 1800, accessTokenLifespan: 300,
  accessCodeLifespanLogin: 1800, // a page opened with a mail link works at most this long (see ENROLMENT_PAGE_MS)
  eventsEnabled: true, adminEventsEnabled: true, adminEventsDetailsEnabled: false, enabledEventTypes: EVENT_TYPES, eventsListeners: ["jboss-logging", "email"],
  internationalizationEnabled: true, supportedLocales: ["en", "tr"], defaultLocale: "en",
};

/** Settings that silently remove a protection when somebody changes them in the admin console. Our service relies on them, so
 * they are read back here and must also be checked regularly in operation. With passkeys on the password form, Keycloak reports
 * "pwd" for a sign-in without any password (measured): the mail box alone could then complete a re-enrolment. */
export async function configurationProblems(realm: string): Promise<string[]> {
  const now = await adminJson<Record<string, unknown>>(`/${realm}`);
  return Object.entries(REALM_SETTINGS).filter(([k, v]) => {
    const is = now[k] ?? (v === false ? false : undefined);
    return Array.isArray(v) ? [...v].sort().join() !== [...(is as string[] ?? [])].sort().join() : is !== v;
  }).map(([k]) => k);
}

export async function hardenRealm(realm: string, maxAge = { g2: 36000, g3: 300 }): Promise<{ firstBroker: string; postBroker: string }> {
  await adminJson(`/${realm}`, { method: "PUT", body: JSON.stringify({ ...await adminJson<object>(`/${realm}`), ...REALM_SETTINGS }) }); // some fields are ignored in a partial update
  const problems = await configurationProblems(realm); if (problems.length) throw new Error(`realm settings not stored: ${problems.join(", ")}`);
  await levelledBrowserFlow(realm, maxAge);
  await safeResetFlow(realm);
  const firstBroker = await safeFirstBrokerFlow(realm), postBroker = await postBrokerFlow(realm);
  await authenticationMethods(realm);
  await restrictSelfService(realm);
  await lockEmail(realm);
  return { firstBroker, postBroker };
}
