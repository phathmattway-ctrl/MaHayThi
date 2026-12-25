create table public.newsletter_signups(email text primary key, signed_up_at timestamptz not null default now());
alter table public.newsletter_signups enable row level security;
revoke all on public.newsletter_signups from anon,authenticated;
create function public.join_newsletter(address text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if length(address)>254 or address !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then raise exception 'Invalid email'; end if;
 insert into public.newsletter_signups(email) values(lower(address)) on conflict do nothing;
 return true;
end $$;
revoke all on function public.join_newsletter(text) from public;
grant execute on function public.join_newsletter(text) to anon,authenticated;
