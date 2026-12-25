alter table public.products add column department text not null default 'Women' check (department in ('Men','Women'));
insert into public.products (id,name,category,price,department) values
(17,'Men’s Navy Polo Shirt','Tops',29000,'Men'),
(18,'Men’s Sky Oxford Shirt','Tops',38000,'Men'),
(19,'Men’s Sand Cotton T-Shirt','Tops',21000,'Men'),
(20,'Men’s Olive Utility Overshirt','Outerwear',46000,'Men'),
(21,'Men’s Striped Camp Shirt','Tops',34000,'Men'),
(22,'Men’s Charcoal Sweatshirt','Tops',39000,'Men');
