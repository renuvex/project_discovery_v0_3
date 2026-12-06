-- IP-3 tenant isolation. Run by the owner (migration) role. The API connects as a separate login role with no ownership,
-- no superuser and no BYPASSRLS (granted by grantApiRole in src/db.ts).
create table business (
  id uuid primary key,
  name text not null
);

create table app_user (
  id uuid primary key
);

create table membership (
  user_id uuid not null references app_user (id),
  business_id uuid not null references business (id),
  primary key (user_id, business_id)
);

-- Sessions store only a SHA-256 of the token. The API role cannot read this table; it resolves a token hash (computed
-- in the application, so the raw token never reaches the database or its logs) through resolve_session(), which
-- returns the user id of a live session and nothing else. The function's owner is set to a non-superuser role that may
-- only read this table (createApiRole in src/db.ts).
create table session (
  token_sha256 text primary key,
  user_id uuid not null references app_user (id),
  expires_at timestamptz not null,
  revoked_at timestamptz
);

create function resolve_session(token_sha256 text) returns uuid
language plpgsql stable security definer set search_path = pg_catalog, pg_temp as $$
begin
  if token_sha256 is null or token_sha256 !~ '^[0-9a-f]{64}$' then
    raise exception 'resolve_session expects a token hash';
  end if;
  return (select s.user_id from public.session s
          where s.token_sha256 = resolve_session.token_sha256 and s.revoked_at is null and s.expires_at > now());
end
$$;
revoke all on function resolve_session(text) from public;

-- The business of the current transaction. Reading tenant data without one is an error, not an empty result: a code path
-- that forgot to set it must fail loudly instead of reporting "no orders" (a missing value is not zero).
create function app_business_id() returns uuid
language plpgsql stable set search_path = pg_catalog, pg_temp as $$
declare v text := nullif(current_setting('app.business_id', true), '');
begin
  if v is null then
    raise exception 'no business set for this transaction';
  end if;
  return v::uuid;
end
$$;

-- Tenant-owned data. Every row carries its business; row-level security returns only rows of the business set for the
-- current transaction (app.business_id).
create table business_order (
  business_id uuid not null references business (id),
  id uuid not null,
  order_number text not null,
  total numeric not null,
  currency text not null,
  primary key (business_id, id)
);
alter table business_order enable row level security;
alter table business_order force row level security;
create policy business_order_isolation on business_order
  using (business_id = app_business_id());
