-- migrate:up transaction:false
-- Scenario V6 control: the same body without dbmate's transaction; shows what a killed run leaves behind then.
create table ledger.slow_marker_notx (id int primary key);
select pg_sleep(4);
insert into ledger.slow_marker_notx values (1);

-- migrate:down
drop table ledger.slow_marker_notx;
