-- migrate:up
-- Module schemas owned by the non-superuser migration role (dbt_owner). Runtime role dbt_app is created by the test setup.
create schema core;
create schema ledger;
create schema sec;
revoke all on schema sec from public;

create table core.business (
  id uuid primary key,
  name text not null
);

-- The business of the current transaction; reading tenant data without one is an error (fail closed).
create function sec.app_business_id() returns uuid
language plpgsql stable set search_path = pg_catalog, pg_temp as $$
declare v text := nullif(current_setting('app.business_id', true), '');
begin
  if v is null then
    raise exception 'no business set for this transaction';
  end if;
  return v::uuid;
end
$$;
revoke all on function sec.app_business_id() from public;

-- A reviewed SECURITY DEFINER example with a fixed search_path and schema-qualified names.
create function sec.business_name(p_business uuid) returns text
language sql stable security definer set search_path = pg_catalog, pg_temp as $$
  select b.name from core.business b where b.id = p_business
$$;
revoke all on function sec.business_name(uuid) from public;

grant usage on schema core, ledger, sec to dbt_app;
grant execute on function sec.app_business_id(), sec.business_name(uuid) to dbt_app;

-- migrate:down
drop schema ledger cascade;
drop schema sec cascade;
drop schema core cascade;
