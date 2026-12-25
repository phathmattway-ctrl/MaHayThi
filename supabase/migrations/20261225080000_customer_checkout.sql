alter table public.orders add column customer_id uuid references auth.users(id) on delete set null;
create index orders_customer_id_idx on public.orders(customer_id);

create or replace function public.place_order(buyer text,contact text,delivery text,cart jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare receipt uuid; lines jsonb; amount bigint;
begin
if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then
  raise exception 'Login required' using errcode='42501';
end if;
if length(trim(buyer)) not between 1 and 80 or contact !~ '^[+]?[0-9]{7,15}$' or length(trim(delivery)) not between 5 and 300 or jsonb_array_length(cart) not between 1 and 40 then raise exception 'Invalid order'; end if;
select jsonb_agg(jsonb_build_object('product',p.name,'color',coalesce(c.color,p.colors[1]),'size',c.size,'qty',c.qty,'price',p.price)),sum(p.price::bigint*c.qty)
into lines,amount from jsonb_to_recordset(cart) c(id int,size text,qty int,price int,color text) join public.products p using(id)
where coalesce(c.color,p.colors[1])=any(p.colors) and c.price=p.price and c.size in ('XS','S','M','L','XL') and c.qty between 1 and 20;
if lines is null or jsonb_array_length(lines)<>jsonb_array_length(cart) then raise exception 'Invalid cart'; end if;
insert into public.orders(customer_id,customer,phone,address,items,total) values(auth.uid(),trim(buyer),contact,trim(delivery),lines,amount) returning id into receipt;
return receipt;
end $$;
revoke all on function public.place_order(text,text,text,jsonb) from public,anon;
grant execute on function public.place_order(text,text,text,jsonb) to authenticated;

