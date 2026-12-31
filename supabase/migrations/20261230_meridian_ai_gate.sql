-- Who may use Meridian's AI quick add, and how often each day. Holds no plan content and no typed text.
create table public.meridian_ai_owner (
  only_row boolean primary key default true check (only_row),
  code_hash text not null,
  day date not null default current_date,
  used integer not null default 0
);
alter table public.meridian_ai_owner enable row level security;
revoke all on public.meridian_ai_owner from anon, authenticated;

create function public.meridian_ai_gate(p_hash text, p_claim boolean, p_limit integer)
returns text language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  if p_claim then
    insert into public.meridian_ai_owner (code_hash) values (p_hash) on conflict do nothing;
    perform 1 from public.meridian_ai_owner where code_hash = p_hash;
    return case when found then 'ok' else 'refused' end;
  end if;
  update public.meridian_ai_owner
    set used = case when day = current_date then used + 1 else 1 end, day = current_date
    where code_hash = p_hash returning used into n;
  if n is null then return 'refused'; end if;
  return case when n > p_limit then 'limit' else 'ok' end;
end $$;
revoke execute on function public.meridian_ai_gate(text, boolean, integer) from public, anon, authenticated;
grant execute on function public.meridian_ai_gate(text, boolean, integer) to service_role;
grant select, insert, update on public.meridian_ai_owner to service_role;
