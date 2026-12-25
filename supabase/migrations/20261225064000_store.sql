create table public.products(id int primary key, name text not null, category text not null, price int not null check(price>0));
alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon,authenticated;
create policy browse on public.products for select using(true);
insert into public.products values
(1,'Cable Knit Cardigan','Knitwear',48000),
(2,'Wide Leg Jeans','Bottoms',42000),
(3,'Butter Midi Dress','Dresses',52000),
(4,'Relaxed Linen Shirt','Tops',35000),
(5,'Tailored Trousers','Bottoms',39000),
(6,'Rose Bow Blouse','Tops',32000),
(7,'Cropped Denim Jacket','Outerwear',58000),
(8,'Tiered Cotton Skirt','Skirts',36000),
(9,'Noir Maxi Dress','Dresses',55000),
(10,'Cable Knit Sweater','Knitwear',45000),
(11,'Pleated Linen Shorts','Bottoms',28000),
(12,'Blue Stripe Shirt','Tops',34000),
(13,'Classic Trench Coat','Outerwear',85000),
(14,'Mocha Pleated Skirt','Skirts',38000),
(15,'Everyday Cotton Tee','Tops',19000),
(16,'Lilac Floral Dress','Dresses',46000);
create table public.orders(id uuid primary key default gen_random_uuid(),created_at timestamptz default now(),customer text not null,phone text not null,address text not null,items jsonb not null,total bigint not null,status text default 'demo');
alter table public.orders enable row level security;
revoke all on public.orders from anon,authenticated;
create function public.place_order(buyer text,contact text,delivery text,cart jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare receipt uuid; lines jsonb; amount bigint;
begin
if length(trim(buyer)) not between 1 and 80 or contact !~ '^[+]?[0-9]{7,15}$' or length(trim(delivery)) not between 5 and 300 or jsonb_array_length(cart) not between 1 and 40 then raise exception 'Invalid order'; end if;
select jsonb_agg(jsonb_build_object('product',p.name,'size',c.size,'qty',c.qty,'price',p.price)),sum(p.price::bigint*c.qty)
into lines,amount from jsonb_to_recordset(cart) c(id int,size text,qty int,price int) join public.products p using(id)
where c.price=p.price and c.size in ('XS','S','M','L','XL') and c.qty between 1 and 20;
if lines is null or jsonb_array_length(lines)<>jsonb_array_length(cart) then raise exception 'Invalid cart'; end if;
insert into public.orders(customer,phone,address,items,total) values(trim(buyer),contact,trim(delivery),lines,amount) returning id into receipt;
return receipt;
end $$;
revoke all on function public.place_order(text,text,text,jsonb) from public;
grant execute on function public.place_order(text,text,text,jsonb) to anon,authenticated;

