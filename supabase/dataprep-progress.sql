begin;
create table public.dataprep_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and snapshot ? 'state' and snapshot->>'format' = 'DataPrep-v1' and octet_length(snapshot::text) <= 20000000),
 revision bigint not null default 1 check (revision > 0),
 updated_at timestamptz not null default now()
);
alter table public.dataprep_progress enable row level security;
revoke all on public.dataprep_progress from public, anon, authenticated;
grant select, insert(user_id,snapshot), update(snapshot) on public.dataprep_progress to authenticated;
create policy dataprep_read on public.dataprep_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy dataprep_create on public.dataprep_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy dataprep_write on public.dataprep_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create function public.dataprep_version() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
 new.revision := old.revision + 1;
 new.updated_at := now();
 return new;
end;
$$;
revoke execute on function public.dataprep_version() from public,anon,authenticated;
create trigger dataprep_revision before update on public.dataprep_progress for each row execute function public.dataprep_version();
commit;
