-- migrate:up
-- Scenarios V6/V7: two statements with a pause in between; the process is killed or run twice during the pause.
create table ledger.slow_marker (id int primary key);
select pg_sleep(4);
insert into ledger.slow_marker values (1);

-- migrate:down
drop table ledger.slow_marker;
