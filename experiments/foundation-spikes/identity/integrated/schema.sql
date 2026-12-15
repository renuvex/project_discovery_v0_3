-- Integrated identity + authorization experiment (synthetic). Owner: idint_owner; runtime roles: idint_app, idint_auth.
-- Verified scope (D-034): RLS reads the business from sec.scope, a table the runtime roles cannot write. Only
-- sec.enter_business() (SECURITY DEFINER) writes it, after checking the server session, the account state and the
-- membership; the row is bound to this backend and this transaction, so it cannot leak to the next pooled request.
-- People are identified by our own core.app_user.id. The identity provider's (issuer, subject) is only a link to it, so
-- changing the provider changes links, never memberships or history (K15).
create schema core;
create schema ledger;
create schema sec;
create schema comm;
revoke all on schema sec from public;
revoke all on schema comm from public;

create table core.app_user (id uuid primary key default gen_random_uuid(), required_level int not null default 2 check (required_level in (2, 3)),
  created_at timestamptz not null default now());
create table core.identity_link (issuer text not null, subject text not null, user_id uuid not null references core.app_user (id),
  created_at timestamptz not null default now(), primary key (issuer, subject));
-- Which person an external identity (provider + subject) belongs to. Keycloak checks this without a constraint: two people
-- linking the same identity at the same moment both succeeded there (measured). The primary key here decides.
-- `issuers`: the identity-provider instances at which this link currently exists (two during a provider move).
create table core.external_identity (provider text not null, subject text not null, user_id uuid not null references core.app_user (id),
  issuers text[] not null, linked_at timestamptz not null default now(), primary key (provider, subject));
create table core.business (id uuid primary key, name text not null, owner_changes bigint not null default 0);
create table core.membership (
  user_id uuid not null references core.app_user (id), business_id uuid not null references core.business (id),
  role text not null check (role in ('owner', 'admin', 'member')), active boolean not null default true,
  approver_since timestamptz not null default now(), primary key (user_id, business_id)
);
-- Sticky dual approval: once on, never off again (trigger below).
create table core.business_policy (business_id uuid primary key references core.business (id), dual_approval boolean not null default false);

-- Security parameters (values are experiment settings, not product decisions).
create table sec.policy (singleton boolean primary key default true check (singleton), max_idp_staleness interval not null, step_up interval not null,
  hold interval not null, approval_ttl interval not null, approver_wait interval not null);
-- State of the account as our service knows it. Our own locks are written here first and apply on the next request,
-- whether or not the identity provider can be reached.
-- `blocks` is a set of reasons: lifting one never lifts another. credentials_changed_at is in the identity provider's clock,
-- because it is compared with its authentication times; hold_until is in ours.
create table sec.account_state (user_id uuid primary key references core.app_user (id), blocks text[] not null default '{}',
  credentials_changed_at timestamptz, hold_until timestamptz);
-- State of one person at ONE identity-provider instance: during a provider move two exist, and neither may cover for the other.
create table sec.identity_state (issuer text not null, user_id uuid not null references core.app_user (id),
  unconfirmed_since timestamptz,  -- set while this person alone cannot be checked there (our clock)
  -- Re-enrolment of a person without a usable strong factor, through a link in a mail (the provider's clock): when it began;
  -- until when the link, or a page opened with it, can still enrol a factor; completed with the old password or not.
  reenrol_started timestamptz, reenrol_until timestamptz, reenrol_done boolean not null default false, primary key (issuer, user_id));
-- What we have already acted on at the identity provider: the comparison with its live state finds every other change, also
-- one without an event (administrator, lost answer, missed event). `password_unproven`: the last password change happened
-- without an existing second factor, so it proves no more than access to the mail box.
create table sec.credential_state (issuer text not null, subject text not null, password_created bigint, factors text[] not null,
  password_unproven boolean not null default false, primary key (issuer, subject));
-- Per identity-provider instance: the event cursor (its clock) and the last successful synchronisation (the lease, our clock).
create table sec.idp_sync (issuer text primary key, cursor_ms bigint not null, last_ok timestamptz);
create table sec.processed_event (event_id text primary key, at timestamptz not null default now());
-- Message requests (stands in for the D-035 communication contract): security messages, one per event.
create table comm.message_request (id bigint generated always as identity primary key, event_key text not null unique,
  user_id uuid not null, kind text not null, created_at timestamptz not null default now());

create table sec.session (
  id text primary key, user_id uuid not null references core.app_user (id), issuer text not null, idp_sid text, auth_time timestamptz not null, level int not null,
  created_at timestamptz not null default clock_timestamp(), expires_at timestamptz not null, revoked_at timestamptz
);
create index on sec.session (idp_sid);
create index on sec.session (user_id) where revoked_at is null;
create unlogged table sec.scope (pid int not null, xid xid8 not null, business_id uuid not null, actor text not null, primary key (pid, xid));

create table sec.api_key (
  id text primary key, key_hash text not null, owner_id uuid references core.app_user (id), service_name text, business_id uuid not null references core.business (id),
  revoked_at timestamptz, check ((owner_id is null) <> (service_name is null))
);
create table sec.approval (
  id uuid primary key default gen_random_uuid(), business_id uuid not null, operation text not null, params_hash text not null,
  requested_by uuid not null, approved_by uuid, status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'invalid', 'used')),
  expires_at timestamptz not null, created_at timestamptz not null default now()
);
create table ledger.provider_setting (business_id uuid primary key references core.business (id), value text not null, changes int not null default 0);

create table ledger.business_order (
  business_id uuid not null references core.business (id), id uuid not null, total numeric not null, currency text not null,
  primary key (business_id, id)
);

-- The business of the current transaction, or an error (fail closed).
create function sec.current_business() returns uuid language plpgsql stable security definer
set search_path = pg_catalog, pg_temp as $$
declare b uuid;
begin
  select s.business_id into b from sec.scope s where s.pid = pg_backend_pid() and s.xid = pg_current_xact_id();
  if b is null then raise exception 'no verified business scope'; end if;
  return b;
end $$;

-- Opens a server session for a verified identity. SQLSTATEs: 28000 unknown identity or blocked account, 28P01 sign-in
-- level below the MFA baseline, 28P06 a re-enrolment that has not been completed, 28P05 level below what this account requires (passkey), 28P02 authentication older than the last credential change (an old SSO cookie).
create function sec.open_session(p_id text, p_issuer text, p_subject text, p_sid text, p_auth_time timestamptz, p_level int, p_ttl interval) returns uuid
language plpgsql volatile security definer set search_path = pg_catalog, pg_temp as $$
declare u uuid; need int; st sec.account_state%rowtype;
begin
  select l.user_id into u from core.identity_link l where l.issuer = p_issuer and l.subject = p_subject;
  if u is null then raise exception 'unknown identity' using errcode = '28000'; end if;
  insert into sec.account_state (user_id) values (u) on conflict do nothing;
  select * into st from sec.account_state a where a.user_id = u for share; -- serialised against a concurrent credential change
  if cardinality(st.blocks) > 0 then raise exception 'account blocked' using errcode = '28000'; end if;
  if exists (select 1 from sec.identity_state i where i.issuer = p_issuer and i.user_id = u and i.reenrol_started is not null and not i.reenrol_done) then
    raise exception 're-enrolment not completed' using errcode = '28P06';
  end if;
  if p_level < 2 then raise exception 'second factor required' using errcode = '28P01'; end if;
  select a.required_level into need from core.app_user a where a.id = u;
  if p_level < need then raise exception 'a passkey is required' using errcode = '28P05'; end if;
  if st.credentials_changed_at is not null and p_auth_time <= date_trunc('second', st.credentials_changed_at) then
    raise exception 'sign in again' using errcode = '28P02';
  end if;
  insert into sec.session (id, user_id, issuer, idp_sid, auth_time, level, expires_at) values (p_id, u, p_issuer, p_sid, p_auth_time, p_level, now() + p_ttl);
  return u;
end $$;

-- Has this person's state been confirmed at this identity-provider instance recently enough?
create function sec.idp_confirmed(p_user uuid, p_issuer text) returns boolean language sql stable security definer
set search_path = pg_catalog, pg_temp as $$
  select exists (select 1 from sec.idp_sync i, sec.policy p where i.issuer = p_issuer and i.last_ok > now() - p.max_idp_staleness)
    and not exists (select 1 from sec.identity_state a, sec.policy p where a.issuer = p_issuer and a.user_id = p_user and a.unconfirmed_since < now() - p.max_idp_staleness) $$;

-- The same without a session (personal API keys, people of an approval): confirmed at every instance in use that knows the
-- person. One instance that works must not cover for another one at which the person may have been disabled.
create function sec.person_confirmed(p_user uuid) returns boolean language sql stable security definer
set search_path = pg_catalog, pg_temp as $$
  select exists (select 1 from core.identity_link l where l.user_id = p_user and sec.idp_confirmed(p_user, l.issuer))
    and not exists (select 1 from core.identity_link l join sec.idp_sync i on i.issuer = l.issuer where l.user_id = p_user and not sec.idp_confirmed(p_user, l.issuer)) $$;

-- The user of a usable session, or an error. Includes the lease: when the identity provider's state has not been
-- confirmed for longer than max_idp_staleness, sessions are refused (57P05) instead of being trusted blindly.
create function sec.session_user_id(p_session text) returns uuid language plpgsql stable security definer
set search_path = pg_catalog, pg_temp as $$
declare u uuid; iss text;
begin
  select s.user_id, s.issuer into u, iss from sec.session s join core.app_user x on x.id = s.user_id left join sec.account_state a on a.user_id = s.user_id
   where s.id = p_session and s.revoked_at is null and s.expires_at > now() and s.level >= greatest(2, x.required_level) and coalesce(cardinality(a.blocks), 0) = 0;
  if u is null then raise exception 'session not valid' using errcode = '28000'; end if;
  if not sec.idp_confirmed(u, iss) then
    raise exception 'identity state not confirmed recently' using errcode = '57P05';
  end if;
  return u;
end $$;

-- Sensitive operations: recent authentication and no waiting period after a credential change or recovery.
create function sec.require_sensitive(p_session text) returns void language plpgsql stable security definer
set search_path = pg_catalog, pg_temp as $$
declare u uuid := sec.session_user_id(p_session); p sec.policy%rowtype;
begin
  select * into p from sec.policy;
  if not exists (select 1 from sec.session s where s.id = p_session and s.auth_time > now() - p.step_up) then
    raise exception 'recent authentication required' using errcode = '28P03';
  end if;
  if exists (select 1 from sec.account_state a where a.user_id = u and a.hold_until > now()) then
    raise exception 'waiting period after a credential change' using errcode = '28P04';
  end if;
end $$;

-- Verifies the server session and the membership, then binds the business to this transaction.
create function sec.enter_business(p_session text, p_business uuid) returns text language plpgsql volatile security definer
set search_path = pg_catalog, pg_temp as $$
declare u uuid := sec.session_user_id(p_session); v_role text;
begin
  select m.role into v_role from core.membership m where m.user_id = u and m.business_id = p_business and m.active for share;
  if v_role is null then raise exception 'not a member of this business' using errcode = '42501'; end if;
  insert into sec.scope (pid, xid, business_id, actor) values (pg_backend_pid(), pg_current_xact_id(), p_business, u::text)
  on conflict (pid, xid) do update set business_id = excluded.business_id, actor = excluded.actor;
  return v_role;
end $$;

-- API keys have their own contract: no sign-in lease (a service key does not depend on the identity provider). A personal
-- key works only while its owner is a member, not blocked and recently confirmed; a service key is not tied to a person.
create function sec.enter_business_by_key(p_key_id text, p_key_hash text) returns uuid language plpgsql volatile security definer
set search_path = pg_catalog, pg_temp as $$
declare k record;
begin
  select * into k from sec.api_key where id = p_key_id and key_hash = p_key_hash and revoked_at is null;
  if k.id is null then raise exception 'api key not valid' using errcode = '28000'; end if;
  if k.owner_id is not null and (not exists (select 1 from core.membership m where m.user_id = k.owner_id and m.business_id = k.business_id and m.active)
     or exists (select 1 from sec.account_state a where a.user_id = k.owner_id and cardinality(a.blocks) > 0)) then
    raise exception 'key owner is no longer allowed' using errcode = '42501';
  end if;
  if k.owner_id is not null and not sec.person_confirmed(k.owner_id) then
    raise exception 'identity state of the key owner not confirmed recently' using errcode = '57P05';
  end if;
  insert into sec.scope (pid, xid, business_id, actor) values (pg_backend_pid(), pg_current_xact_id(), k.business_id, coalesce(k.owner_id::text, 'service:' || k.service_name))
  on conflict (pid, xid) do update set business_id = excluded.business_id, actor = excluded.actor;
  return k.business_id;
end $$;

-- --- transaction approval (K10/K12, scenario 21) ---------------------------------------------------------------------
create function sec.params_hash(p_operation text, p_params jsonb) returns text language sql immutable
set search_path = pg_catalog, pg_temp as $$ select encode(sha256(convert_to(p_operation || chr(10) || p_params::text, 'UTF8')), 'hex') $$;

create function sec.is_approver(p_user uuid, p_business uuid) returns boolean language sql stable security definer
set search_path = pg_catalog, pg_temp as $$
  select exists (select 1 from core.membership m, sec.policy p where m.user_id = p_user and m.business_id = p_business and m.active
    and m.role in ('owner', 'admin') and m.approver_since <= now() - p.approver_wait)
    and not exists (select 1 from sec.account_state a where a.user_id = p_user and (cardinality(a.blocks) > 0 or a.hold_until > now())) $$;

create function sec.request_approval(p_session text, p_business uuid, p_operation text, p_params jsonb) returns uuid
language plpgsql volatile security definer set search_path = pg_catalog, pg_temp as $$
declare u uuid := sec.session_user_id(p_session); v uuid;
begin
  perform sec.require_sensitive(p_session);
  if not sec.is_approver(u, p_business) then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into sec.approval (business_id, operation, params_hash, requested_by, expires_at)
  select p_business, p_operation, sec.params_hash(p_operation, p_params), u, now() + p.approval_ttl from sec.policy p returning id into v;
  return v;
end $$;

create function sec.decide_approval(p_session text, p_approval uuid, p_approve boolean) returns text
language plpgsql volatile security definer set search_path = pg_catalog, pg_temp as $$
declare u uuid := sec.session_user_id(p_session); a sec.approval%rowtype;
begin
  perform sec.require_sensitive(p_session);
  select * into a from sec.approval x where x.id = p_approval for update;
  if a.id is null or not sec.is_approver(u, a.business_id) then raise exception 'not allowed' using errcode = '42501'; end if;
  if a.requested_by = u then raise exception 'the requester cannot decide' using errcode = '42501'; end if;
  if a.status <> 'pending' or a.expires_at <= now() then raise exception 'approval is not open' using errcode = '55000'; end if;
  update sec.approval set status = case when p_approve then 'approved' else 'rejected' end, approved_by = u where id = a.id;
  return case when p_approve then 'approved' else 'rejected' end;
end $$;

-- The only way to change the setting, for every channel (screen, API, job): the approval is consumed in the same
-- transaction, for exactly these parameters, and both people's rights are checked again at execution time.
create function sec.execute_change_setting(p_approval uuid, p_params jsonb) returns void
language plpgsql volatile security definer set search_path = pg_catalog, pg_temp as $$
declare a sec.approval%rowtype;
begin
  select * into a from sec.approval x where x.id = p_approval;
  if a.id is null or a.business_id <> sec.current_business() then raise exception 'no usable approval' using errcode = '55000'; end if;
  -- Lock order: memberships, account states, approval; the triggers that invalidate approvals use the same order. A
  -- concurrent removal or lock therefore either happens before these checks or waits for this transaction.
  perform 1 from core.membership m where m.business_id = a.business_id and m.user_id in (a.requested_by, a.approved_by) order by m.user_id for share;
  perform 1 from sec.account_state t where t.user_id in (a.requested_by, a.approved_by) order by t.user_id for share;
  select * into a from sec.approval x where x.id = p_approval for update;
  if a.operation <> 'change_setting' or a.status <> 'approved' or a.expires_at <= now() then raise exception 'no usable approval' using errcode = '55000'; end if;
  if not sec.is_approver(a.requested_by, a.business_id) or not sec.is_approver(a.approved_by, a.business_id) then
    raise exception 'requester or approver is no longer allowed' using errcode = '42501';
  end if;
  if not sec.person_confirmed(a.requested_by) or not sec.person_confirmed(a.approved_by) then
    raise exception 'identity state of the requester or approver not confirmed recently' using errcode = '57P05';
  end if;
  if a.params_hash <> sec.params_hash('change_setting', p_params) then raise exception 'parameters differ from the approved ones' using errcode = '22023'; end if;
  update sec.approval set status = 'used' where id = a.id;
  insert into ledger.provider_setting (business_id, value, changes) values (a.business_id, p_params ->> 'value', 1)
  on conflict (business_id) do update set value = excluded.value, changes = ledger.provider_setting.changes + 1;
end $$;

-- Open approvals fall when the requester's or the approver's membership, role or account state changes.
create function sec.drop_open_approvals() returns trigger language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
begin
  if tg_table_name = 'membership' then
    if tg_op = 'UPDATE' and new.role = old.role and new.active = old.active and new.business_id = old.business_id and new.user_id = old.user_id then return null; end if;
    update sec.approval set status = 'invalid' where status in ('pending', 'approved') and business_id = old.business_id and old.user_id in (requested_by, approved_by);
  elsif cardinality(new.blocks) > 0 or new.credentials_changed_at is distinct from old.credentials_changed_at or new.hold_until is distinct from old.hold_until then
    update sec.approval set status = 'invalid' where status in ('pending', 'approved') and new.user_id in (requested_by, approved_by);
  end if;
  return null;
end $$;
create trigger membership_drops_approvals after update or delete on core.membership for each row execute function sec.drop_open_approvals();
create trigger account_state_drops_approvals after update on sec.account_state for each row execute function sec.drop_open_approvals();

-- A person who gains an approving role (or comes back) starts the waiting period again.
create function core.restart_approver_wait() returns trigger language plpgsql as $$
begin
  if new.role in ('owner', 'admin') and new.active and (old.role = 'member' or not old.active) then new.approver_since := now(); end if;
  return new;
end $$;
create trigger membership_approver_wait before update on core.membership for each row execute function core.restart_approver_wait();

create function core.sticky_dual_approval() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' then
    if old.dual_approval then raise exception 'dual approval cannot be switched off'; end if; -- delete + re-insert is no way round
    return old;
  end if;
  if old.dual_approval and (not new.dual_approval or new.business_id <> old.business_id) then raise exception 'dual approval cannot be switched off'; end if;
  return new;
end $$;
create trigger business_policy_sticky before update or delete on core.business_policy for each row execute function core.sticky_dual_approval();

create function core.protect_last_owner() returns trigger language plpgsql as $$
begin
  -- Serialise owner changes per business (two concurrent demotions must not both see the other owner).
  -- A real update, not only a lock: under REPEATABLE READ the second transaction then fails instead of using its old snapshot.
  update core.business set owner_changes = owner_changes + 1 where id = old.business_id;
  if old.role = 'owner' and old.active
     and (tg_op = 'DELETE' or new.role <> 'owner' or not new.active or new.business_id <> old.business_id or new.user_id <> old.user_id)
     and not exists (select 1 from core.membership m where m.business_id = old.business_id and m.role = 'owner' and m.active and m.user_id <> old.user_id) then
    raise exception 'the last owner cannot be removed or demoted';
  end if;
  return coalesce(new, old);
end $$;
create function core.refuse_truncate() returns trigger language plpgsql as $$
begin raise exception 'truncate is not allowed on %', tg_table_name; end $$;
create trigger membership_no_truncate before truncate on core.membership for each statement execute function core.refuse_truncate();
create trigger business_policy_no_truncate before truncate on core.business_policy for each statement execute function core.refuse_truncate();
create trigger membership_last_owner before update or delete on core.membership for each row execute function core.protect_last_owner();

alter table ledger.business_order enable row level security;
alter table ledger.business_order force row level security;
create policy business_order_isolation on ledger.business_order using (business_id = (select sec.current_business()));

alter table ledger.provider_setting enable row level security;
alter table ledger.provider_setting force row level security;
create policy provider_setting_isolation on ledger.provider_setting using (business_id = (select sec.current_business()));

-- Two runtime roles. idint_auth (sign-in and identity synchronisation) keeps sessions, account state, the lease and
-- message requests. idint_app (data access) can only enter a business through the verifying functions. Neither can write
-- sec.scope, memberships, identity links, API keys or approvals directly.
grant usage on schema core, ledger, sec to idint_app, idint_auth;
grant usage on schema comm to idint_auth;
revoke all on all tables in schema sec, comm from public;
revoke all on all functions in schema sec from public;
grant execute on function sec.current_business(), sec.enter_business(text, uuid), sec.enter_business_by_key(text, text), sec.require_sensitive(text),
  sec.request_approval(text, uuid, text, jsonb), sec.decide_approval(text, uuid, boolean), sec.execute_change_setting(uuid, jsonb) to idint_app;
grant execute on function sec.open_session(text, text, text, text, timestamptz, int, interval), sec.session_user_id(text), sec.require_sensitive(text) to idint_auth;
grant select, insert on ledger.business_order to idint_app;
grant select on ledger.provider_setting to idint_app;
grant select on core.business_policy to idint_app;
grant select on core.identity_link, core.app_user, core.membership to idint_auth;
grant select, insert, update (issuers), delete on core.external_identity to idint_auth;
grant select on sec.session, sec.account_state, sec.identity_state, sec.credential_state, sec.policy, sec.idp_sync, sec.processed_event to idint_auth;
grant select (owner_id, revoked_at) on sec.api_key to idint_auth; -- whom the synchroniser must keep checking
grant select (id, business_id, requested_by, approved_by, status, expires_at) on sec.approval to idint_auth;
grant update (revoked_at) on sec.session to idint_auth;
grant insert, update on sec.account_state, sec.identity_state, sec.credential_state, sec.idp_sync to idint_auth;
grant insert on sec.processed_event, comm.message_request to idint_auth;
grant select (event_key) on comm.message_request to idint_auth; -- needed by "on conflict (event_key)"; message content stays unreadable
